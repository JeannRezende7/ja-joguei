exports.handler = async (event) => {
  try {
    const {
      search = "",
      page_size: pageSize = "30",
      ordering = "-relevance",
    } = event.queryStringParameters || {};

    const key = process.env.RAWG_KEY;
    if (!key) {
      return jsonResponse(500, { error: "RAWG_KEY não configurada" });
    }

    const params = new URLSearchParams({
      key,
      search,
      page_size: pageSize,
      ordering,
    });
    const response = await fetch(`https://api.rawg.io/api/games?${params}`);
    const body = await response.text();

    return {
      statusCode: response.status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body,
    };
  } catch (error) {
    return jsonResponse(500, { error: String(error) });
  }
};

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  };
}
