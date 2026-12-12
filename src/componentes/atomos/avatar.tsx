export function Avatar({ nome, foto, className = '' }: { nome: string; foto?: string | null; className?: string }) {
  return <div className={`profile-avatar ${className}`} aria-hidden="true">{foto
    ? <img src={foto} alt="" />
    : nome.trim().slice(0, 1).toLocaleUpperCase('pt-BR') || '?'}</div>
}
