/** Introdução da landing do tipo. Texto do dono (settings) sempre como texto: parágrafos por linha em branco. */
export function TypeIntro({ text }: { text: string }) {
  return (
    <div className="type-intro">
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}
