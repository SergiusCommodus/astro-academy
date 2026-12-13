// Completion certificate (not an accredited credential). Template pending George's approval.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const canIssueCertificate = (track, progress) => !!track.certificate && progress.complete;
export function certificateSvg({ name, trackTitle, date }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" role="img" aria-label="Certificate of completion">
<rect width="800" height="560" fill="#050507"/><rect x="20" y="20" width="760" height="520" fill="none" stroke="#9DB4FF" stroke-width="3" rx="16"/>
<text x="400" y="110" text-anchor="middle" fill="#9DB4FF" font-family="system-ui,sans-serif" font-size="22" letter-spacing="6">ASTRO ACADEMY</text>
<text x="400" y="190" text-anchor="middle" fill="#F2F4FF" font-family="system-ui,sans-serif" font-size="40" font-weight="700">Certificate of Completion</text>
<text x="400" y="260" text-anchor="middle" fill="#A9B2CF" font-family="system-ui,sans-serif" font-size="20">This certifies that</text>
<text x="400" y="320" text-anchor="middle" fill="#F2F4FF" font-family="system-ui,sans-serif" font-size="36">${esc(name)}</text>
<text x="400" y="380" text-anchor="middle" fill="#A9B2CF" font-family="system-ui,sans-serif" font-size="20">completed the ${esc(trackTitle)} track</text>
<text x="400" y="450" text-anchor="middle" fill="#6B7391" font-family="system-ui,sans-serif" font-size="16">${esc(date)} · Not an accredited credential</text></svg>`;
}
