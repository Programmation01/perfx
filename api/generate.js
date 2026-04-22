export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { sport, level, goal, days } = req.body;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `Tu es un coach sportif expert. Génère un programme d'entraînement hebdomadaire personnalisé.
Sport: ${sport} | Niveau: ${level} | Objectif: ${goal} | Séances: ${days}/semaine
Réponds UNIQUEMENT en JSON valide, sans backticks, sans markdown:
{"titre":"...","resume":"...","jours":[{"jour":"...","theme":"...","exercices":["..."]}],"conseils":["...","...","..."]}`,
        }],
      }),
    });

    const data = await response.json();
    const text = data.content?.find((b) => b.type === "text")?.text || "";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    res.status(200).json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur de génération" });
  }
}