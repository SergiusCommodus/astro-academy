// Completion certificate (not an accredited credential). Template pending George's approval.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const canIssueCertificate = (track, progress) => !!track.certificate && progress.complete;
export function certificateSvg({ name, trackTitle, date }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" role="img" aria-label="Certificate of completion">
<defs><linearGradient id="cfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9A8FF"/><stop offset=".5" stop-color="#7C5CFF"/><stop offset="1" stop-color="#3FD0F0"/></linearGradient></defs>
<rect width="800" height="560" fill="#050507"/><rect class="cf-frame" pathLength="1" x="20" y="20" width="760" height="520" fill="none" stroke="#9DB4FF" stroke-width="3" rx="16"/>
<rect x="34" y="34" width="732" height="492" fill="none" stroke="#22263A" stroke-width="1" rx="10"/>
<text class="cf-line" style="--i:0" x="400" y="110" text-anchor="middle" fill="#9DB4FF" font-family="system-ui,sans-serif" font-size="22" letter-spacing="6">ASTRO ACADEMY</text>
<text class="cf-line" style="--i:1" x="400" y="190" text-anchor="middle" fill="#F2F4FF" font-family="system-ui,sans-serif" font-size="40" font-weight="700">Certificate of Completion</text>
<text class="cf-line" style="--i:2" x="400" y="260" text-anchor="middle" fill="#A9B2CF" font-family="system-ui,sans-serif" font-size="20">This certifies that</text>
<text class="cf-line" style="--i:3" x="400" y="320" text-anchor="middle" fill="#F2F4FF" font-family="system-ui,sans-serif" font-size="36">${esc(name)}</text>
<text class="cf-line" style="--i:4" x="400" y="380" text-anchor="middle" fill="#A9B2CF" font-family="system-ui,sans-serif" font-size="20">completed the ${esc(trackTitle)} track</text>
<text class="cf-line" style="--i:5" x="400" y="450" text-anchor="middle" fill="#6B7391" font-family="system-ui,sans-serif" font-size="16">${esc(date)} · Not an accredited credential</text>
<g class="cf-seal"><circle cx="680" cy="446" r="40" fill="none" stroke="url(#cfg)" stroke-width="3"/><circle cx="680" cy="446" r="32" fill="#10121A" stroke="#22263A"/><path d="M680 428l5.2 11.8 12.8 1.2-9.7 8.5 2.9 12.5-11.2-6.6-11.2 6.6 2.9-12.5-9.7-8.5 12.8-1.2z" fill="none" stroke="url(#cfg)" stroke-width="2.5" stroke-linejoin="round"/></g>
</svg>`;
}
