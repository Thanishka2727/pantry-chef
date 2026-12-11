const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/';
const REQUEST_TIMEOUT_MS = 15_000;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStringArray(value, { allowEmpty = false } = {}) {
  return (
    Array.isArray(value) &&
    (allowEmpty || value.length > 0) &&
    value.every(isNonEmptyString)
  );
}

function validateRecipe(recipe, filters) {
  const expectedKeys = [
    'title',
    'usesIngredients',
    'missingIngredients',
    'timeMinutes',
    'steps',
  ];

  if (
    !recipe ||
    typeof recipe !== 'object' ||
    Array.isArray(recipe) ||
    Object.keys(recipe).length !== expectedKeys.length ||
    !expectedKeys.every((key) => Object.prototype.hasOwnProperty.call(recipe, key)) ||
    !isNonEmptyString(recipe.title) ||
    !isStringArray(recipe.usesIngredients) ||
    !isStringArray(recipe.missingIngredients, { allowEmpty: true }) ||
    !Number.isFinite(recipe.timeMinutes) ||
    recipe.timeMinutes <= 0 ||
    !isStringArray(recipe.steps)
  ) {
    return false;
  }

  return !filters.maxTime || recipe.timeMinutes <= filters.maxTime;
}

function getPrompt({ ingredients, expiringIngredients, filters }) {
  return [
    'Suggest up to 3 practical recipes using the provided pantry ingredients.',
    'Prefer expiring ingredients first and use them prominently.',
    'Assume salt, oil, water, and common spices are already available; never list them under missingIngredients.',
    'Respect all supplied filters: diet (veg or nonveg), maxTime in minutes, and cuisine.',
    'Return only a JSON array. Each recipe must have exactly these fields:',
    'title (string), usesIngredients (non-empty array of strings), missingIngredients (array of strings), timeMinutes (positive number), steps (non-empty array of strings).',
    'Do not include markdown or any text outside the JSON array.',
    `Pantry ingredients: ${JSON.stringify(ingredients)}`,
    `Expiring ingredients: ${JSON.stringify(expiringIngredients)}`,
    `Filters: ${JSON.stringify(filters || {})}`,
  ].join('\n');
}

async function requestGeneratedText({ apiKey, model, prompt }) {
  const url = `${GEMINI_ENDPOINT}${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error('Gemini request failed');
    }

    const payload = await response.json();
    const parts = payload?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) {
      return null;
    }

    const text = parts.map((part) => part.text).filter(isNonEmptyString).join('');
    return isNonEmptyString(text) ? text : null;
  } catch {
    throw new Error('Recipe suggestions unavailable');
  } finally {
    clearTimeout(timeout);
  }
}

async function suggestRecipes({ ingredients, expiringIngredients, filters }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey || !model) {
    throw new Error('Recipe suggestions unavailable');
  }

  const prompt = getPrompt({ ingredients, expiringIngredients, filters });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const text = await requestGeneratedText({ apiKey, model, prompt });
    if (!text) {
      continue;
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      continue;
    }

    if (!Array.isArray(parsed)) {
      continue;
    }

    const recipes = parsed
      .filter((recipe) => validateRecipe(recipe, filters || {}))
      .slice(0, 3);

    if (recipes.length > 0) {
      return recipes;
    }
  }

  throw new Error('Recipe suggestions unavailable');
}

module.exports = { suggestRecipes };
