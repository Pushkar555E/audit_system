export type Category={name:string;score:number;detail:string};
export type Issue={status:"critical"|"warning"|"passed";title:string;category:string;why:string;fix:string;impact:"High"|"Medium"|"Low"};
export type Audit={id:string;url:string;date:string;duration:string;score:number;categories:Category[];issues:Issue[]};
const cats=(values:number[]):Category[]=>["Performance","SEO","Security","Accessibility","Mobile UX","Technical"].map((name,i)=>({name,score:values[i],detail:["Speed & delivery","Search visibility","Trust & protection","Inclusive access","Small-screen usability","Site foundations"][i]}));
const issues:Issue[]=[
 {status:"critical",title:"Render-blocking scripts delay first paint",category:"Performance",why:"Visitors see an empty page longer, increasing bounce risk.",fix:"Defer non-critical scripts and inline only essential above-the-fold styles.",impact:"High"},
 {status:"critical",title:"Content Security Policy is missing",category:"Security",why:"A CSP limits the impact of injected or untrusted content.",fix:"Add a restrictive Content-Security-Policy header and test it in report-only mode first.",impact:"High"},
 {status:"warning",title:"Meta description is too long",category:"SEO",why:"Search engines may truncate the message and reduce clarity.",fix:"Rewrite it to 140–160 characters with the primary user benefit first.",impact:"Medium"},
 {status:"warning",title:"Four images need useful alt text",category:"Accessibility",why:"Screen-reader users cannot understand the purpose of these images.",fix:"Add concise, contextual alt text; use empty alt text for decorative images.",impact:"Medium"},
 {status:"warning",title:"Tap targets are closely spaced",category:"Mobile UX",why:"Small targets increase accidental taps on touch devices.",fix:"Use a minimum 44 × 44px target with at least 8px separation.",impact:"Medium"},
 {status:"passed",title:"HTTPS is enabled",category:"Security",why:"Encrypted transport protects data in transit and builds trust.",fix:"No action needed. Keep certificate renewal automated.",impact:"Low"},
 {status:"passed",title:"Responsive viewport is configured",category:"Mobile UX",why:"The layout can adapt correctly to device width.",fix:"No action needed. Continue testing at common breakpoints.",impact:"Low"},
 {status:"passed",title:"Canonical URL is valid",category:"SEO",why:"Canonical signals help prevent duplicate-content confusion.",fix:"No action needed. Keep canonical URLs self-referencing.",impact:"Low"},
];
export const samples:Audit[]=[
 {id:"NX-7F2A91",url:"https://northstar-demo.example",date:"Jul 11, 2026 · 9:42 PM",duration:"46 sec",score:84,categories:cats([78,91,82,86,88,79]),issues},
 {id:"NX-3B8C24",url:"https://willow-labs.example",date:"Jul 9, 2026 · 2:18 PM",duration:"51 sec",score:67,categories:cats([54,74,63,71,76,65]),issues:issues.slice(0,7)},
 {id:"NX-9D1E06",url:"https://orbit-market.example",date:"Jul 4, 2026 · 11:05 AM",duration:"39 sec",score:38,categories:cats([29,46,31,42,48,34]),issues:issues.slice(0,6)},
];
export const consultation={eyebrow:"Need a human second opinion?",title:"Turn your audit into a clear growth plan.",body:"Nexora Digital can help prioritize the fixes that improve speed, visibility and conversions fastest.",cta:"Book a free consultation"};
export function normaliseUrl(raw:string){let s=raw.trim();if(!/^https?:\/\//i.test(s))s=`https://${s}`;try{const u=new URL(s);if(!u.hostname.includes("."))return null;return u.href.replace(/\/$/,"")}catch{return null}}
