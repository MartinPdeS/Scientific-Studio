/*!
MIT License

Copyright (c) 2026 Martin Poinsinet de Sivry-Houle

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var w={nm:.001,um:1,\u00B5m:1,mm:1e3,m:1e6},y=/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[a-zA-Z_µ]\w*|[^\s]/g;function p(t,n,r=w,s=y){if(t.length>180)throw Error("Expression too long");let i=t.match(s)??[],e=0;function o(m=0){let c=i[e++],a;if(c==="("){if(a=o(),i[e++]!==")")throw Error("Expected )")}else if(c==="-"||c==="+"){let[f,g]=o(3);a=[c==="-"?-f:f,g]}else if(n.has(c))a=n.get(c);else if(Number.isFinite(Number(c)))a=Object.hasOwn(r,i[e])?[Number(c)*r[i[e++]],1]:[Number(c),0];else throw Error("Unknown parameter "+(c??""));for(;e<i.length;){let f=i[e],g=f==="+"||f==="-"?1:f==="*"||f==="/"?2:0;if(g<=m)break;e++;let[h,b]=o(g);if(g===1&&a[1]!==b)throw Error("Different dimensions cannot be added");a=f==="*"?[a[0]*h,a[1]+b]:f==="/"?[a[0]/h,a[1]-b]:[a[0]+(f==="+"?h:-h),b]}if(!Number.isFinite(a[0]))throw Error("Non-finite result");return a}let u=o();if(e!==i.length||!Number.isFinite(u[0]))throw Error("Invalid expression: "+t);return u}function M(t){let n=new Map,r=new Map;for(let e of t.split(`
`).filter(o=>o.trim())){let o=e.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.+)$/);if(!o||r.has(o[1])||Object.hasOwn(w,o[1]))throw Error("Use unique names, one per line");r.set(o[1],o[2])}let s=new Set;function i(e){if(n.has(e))return;if(s.has(e))throw Error("Circular parameter reference involving "+e);s.add(e);let o=r.get(e);for(let u of o.match(y)??[])r.has(u)&&i(u);n.set(e,p(o,n)),s.delete(e)}for(let e of r.keys())i(e);return{vars:n,length:e=>{let[o,u]=p(e,n);if(u!==1)throw Error("Use a length, e.g. 500 nm");return+o.toPrecision(12)}}}var d=["a","f","p","n","\xB5","m","","k","M","G","T","P","E"],l=new Map;for(let t of["m","s","Hz","V","A","C","W","J","Pa","V/m","A/m\xB2","C/m\xB2","S/m","W/m\xB2","W/m\xB3","W/m K","W/m/K","W/m\xB2/K","J/m\xB3/K","m/V"])d.forEach((n,r)=>l.set(n+t,{symbol:t,index:r}));function x(t,n){if(!n||!t)return t;let[r,s="0"]=String(t).split("e");return+(r+"e"+(Number(s)+n))}function E(t,n,r=0){let s=l.get(n),i=Math.max(Math.abs(t),Math.abs(r));if(!s||!Number.isFinite(t)||!i||i>=.1&&i<1e3)return{value:t,unit:n};let e=Number(i.toExponential().split("e")[1]),o=Math.max(0,Math.min(d.length-1,s.index+Math.floor(e/3)));return{value:x(t,(s.index-o)*3),unit:d[o]+s.symbol}}function N(t,n,r){let s=t.trim().match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*)$/);if(!s)return NaN;let i=Number(s[1]),e=s[2]||n;if(e===r)return i;let o=l.get(e.replace(/^u/,"\xB5")),u=l.get(r);if(!o||!u||o.symbol!==u.symbol)return NaN;let m=x(i,(o.index-u.index)*3);return i&&!m?NaN:m}function k(t,n,r){let s=N(t,n,r);if(!Number.isNaN(s))return s;let i={};r&&(i[r]=1);let e=l.get(r);if(e)for(let[m,c]of l)c.symbol===e.symbol&&(i[m]=x(1,(c.index-e.index)*3),m.startsWith("\xB5")&&(i["u"+m.slice(1)]=i[m]));let o=Object.keys(i).map(m=>m.replace(/[.*+?^\$\{\}()|[\]\\]/g,"\\$&")),u=new RegExp([/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.source,...o,/\S/.source].join("|"),"g");try{let[m,c]=p(t.replaceAll("\xD7","*").replaceAll("\u2212","-"),new Map,i,u);return c===1?+m.toPrecision(14):c!==0||t.match(u)?.some(a=>Object.hasOwn(i,a))?NaN:N(String(+m.toPrecision(14)),n,r)}catch{return NaN}}function v(t,n,r=7){let s=E(+t.toPrecision(r),n);return(s.value+" "+s.unit).trim()}function V(t){try{return localStorage.getItem(t)==="light"}catch{return!1}}function O(t,n){try{localStorage.setItem(t,n?"light":"dark")}catch{}}function P(t,n,r=2){return t?t>r?"menu":t===1&&n?"fixed":"buttons":"empty"}export{P as choiceMode,E as displayQuantity,p as evaluate,M as expressions,v as formatQuantity,k as parseQuantity,V as readLightTheme,O as saveTheme};
