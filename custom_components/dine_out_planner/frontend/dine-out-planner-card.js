const e=globalThis,t=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const s=this.t;if(t&&void 0===e){const t=void 0!==s&&1===s.length;t&&(e=r.get(s)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(s,e))}return e}toString(){return this.cssText}};const a=(e,...t)=>{const r=1===e.length?e[0]:t.reduce((t,s,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[r+1],e[0]);return new i(r,e,s)},o=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return(e=>new i("string"==typeof e?e:e+"",void 0,s))(t)})(e):e,{is:n,defineProperty:l,getOwnPropertyDescriptor:d,getOwnPropertyNames:c,getOwnPropertySymbols:p,getPrototypeOf:h}=Object,u=globalThis,g=u.trustedTypes,m=g?g.emptyScript:"",f=u.reactiveElementPolyfillSupport,v=(e,t)=>e,_={toAttribute(e,t){switch(t){case Boolean:e=e?m:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=null!==e;break;case Number:s=null===e?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch(e){s=null}}return s}},b=(e,t)=>!n(e,t),$={attribute:!0,type:String,converter:_,reflect:!1,useDefault:!1,hasChanged:b};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let y=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=$){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),r=this.getPropertyDescriptor(e,s,t);void 0!==r&&l(this.prototype,e,r)}}static getPropertyDescriptor(e,t,s){const{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){const a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??$}static _$Ei(){if(this.hasOwnProperty(v("elementProperties")))return;const e=h(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(v("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v("properties"))){const e=this.properties,t=[...c(e),...p(e)];for(const s of t)this.createProperty(s,e[s])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const s=this._$Eu(e,t);void 0!==s&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const e of s)t.unshift(o(e))}else void 0!==e&&t.push(o(e));return t}static _$Eu(e,t){const s=t.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((s,r)=>{if(t)s.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const t of r){const r=document.createElement("style"),i=e.litNonce;void 0!==i&&r.setAttribute("nonce",i),r.textContent=t.cssText,s.appendChild(r)}})(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){const s=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,s);if(void 0!==r&&!0===s.reflect){const i=(void 0!==s.converter?.toAttribute?s.converter:_).toAttribute(t,s.type);this._$Em=e,null==i?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){const s=this.constructor,r=s._$Eh.get(e);if(void 0!==r&&this._$Em!==r){const e=s.getPropertyOptions(r),i="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:_;this._$Em=r;const a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,s,r=!1,i){if(void 0!==e){const a=this.constructor;if(!1===r&&(i=this[e]),s??=a.getPropertyOptions(e),!((s.hasChanged??b)(i,t)||s.useDefault&&s.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,s))))return;this.C(e,t,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:r,wrapped:i},a){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||void 0!==a)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,s]of e){const{wrapped:e}=s,r=this[t];!0!==e||this._$AL.has(t)||void 0===r||this.C(t,void 0,s,r)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[v("elementProperties")]=new Map,y[v("finalized")]=new Map,f?.({ReactiveElement:y}),(u.reactiveElementVersions??=[]).push("2.1.2");const x=globalThis,w=e=>e,k=x.trustedTypes,A=k?k.createPolicy("lit-html",{createHTML:e=>e}):void 0,M="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,S="?"+E,C=`<${S}>`,z=document,P=()=>z.createComment(""),N=e=>null===e||"object"!=typeof e&&"function"!=typeof e,T=Array.isArray,O="[ \t\n\f\r]",H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,U=/-->/g,R=/>/g,Z=RegExp(`>|${O}(?:([^\\s"'>=/]+)(${O}*=${O}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),D=/'/g,I=/"/g,j=/^(?:script|style|textarea|title)$/i,q=e=>(t,...s)=>({_$litType$:e,strings:t,values:s}),B=q(1),L=q(2),V=Symbol.for("lit-noChange"),F=Symbol.for("lit-nothing"),W=new WeakMap,G=z.createTreeWalker(z,129);function K(e,t){if(!T(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==A?A.createHTML(t):t}const J=(e,t)=>{const s=e.length-1,r=[];let i,a=2===t?"<svg>":3===t?"<math>":"",o=H;for(let t=0;t<s;t++){const s=e[t];let n,l,d=-1,c=0;for(;c<s.length&&(o.lastIndex=c,l=o.exec(s),null!==l);)c=o.lastIndex,o===H?"!--"===l[1]?o=U:void 0!==l[1]?o=R:void 0!==l[2]?(j.test(l[2])&&(i=RegExp("</"+l[2],"g")),o=Z):void 0!==l[3]&&(o=Z):o===Z?">"===l[0]?(o=i??H,d=-1):void 0===l[1]?d=-2:(d=o.lastIndex-l[2].length,n=l[1],o=void 0===l[3]?Z:'"'===l[3]?I:D):o===I||o===D?o=Z:o===U||o===R?o=H:(o=Z,i=void 0);const p=o===Z&&e[t+1].startsWith("/>")?" ":"";a+=o===H?s+C:d>=0?(r.push(n),s.slice(0,d)+M+s.slice(d)+E+p):s+E+(-2===d?t:p)}return[K(e,a+(e[s]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),r]};class Y{constructor({strings:e,_$litType$:t},s){let r;this.parts=[];let i=0,a=0;const o=e.length-1,n=this.parts,[l,d]=J(e,t);if(this.el=Y.createElement(l,s),G.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(r=G.nextNode())&&n.length<o;){if(1===r.nodeType){if(r.hasAttributes())for(const e of r.getAttributeNames())if(e.endsWith(M)){const t=d[a++],s=r.getAttribute(e).split(E),o=/([.?@])?(.*)/.exec(t);n.push({type:1,index:i,name:o[2],strings:s,ctor:"."===o[1]?se:"?"===o[1]?re:"@"===o[1]?ie:te}),r.removeAttribute(e)}else e.startsWith(E)&&(n.push({type:6,index:i}),r.removeAttribute(e));if(j.test(r.tagName)){const e=r.textContent.split(E),t=e.length-1;if(t>0){r.textContent=k?k.emptyScript:"";for(let s=0;s<t;s++)r.append(e[s],P()),G.nextNode(),n.push({type:2,index:++i});r.append(e[t],P())}}}else if(8===r.nodeType)if(r.data===S)n.push({type:2,index:i});else{let e=-1;for(;-1!==(e=r.data.indexOf(E,e+1));)n.push({type:7,index:i}),e+=E.length-1}i++}}static createElement(e,t){const s=z.createElement("template");return s.innerHTML=e,s}}function X(e,t,s=e,r){if(t===V)return t;let i=void 0!==r?s._$Co?.[r]:s._$Cl;const a=N(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),void 0===a?i=void 0:(i=new a(e),i._$AT(e,s,r)),void 0!==r?(s._$Co??=[])[r]=i:s._$Cl=i),void 0!==i&&(t=X(e,i._$AS(e,t.values),i,r)),t}class Q{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,r=(e?.creationScope??z).importNode(t,!0);G.currentNode=r;let i=G.nextNode(),a=0,o=0,n=s[0];for(;void 0!==n;){if(a===n.index){let t;2===n.type?t=new ee(i,i.nextSibling,this,e):1===n.type?t=new n.ctor(i,n.name,n.strings,this,e):6===n.type&&(t=new ae(i,this,e)),this._$AV.push(t),n=s[++o]}a!==n?.index&&(i=G.nextNode(),a++)}return G.currentNode=z,r}p(e){let t=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class ee{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,r){this.type=2,this._$AH=F,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=X(this,e,t),N(e)?e===F||null==e||""===e?(this._$AH!==F&&this._$AR(),this._$AH=F):e!==this._$AH&&e!==V&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>T(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==F&&N(this._$AH)?this._$AA.nextSibling.data=e:this.T(z.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,r="number"==typeof s?this._$AC(e):(void 0===s.el&&(s.el=Y.createElement(K(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(t);else{const e=new Q(r,this),s=e.u(this.options);e.p(t),this.T(s),this._$AH=e}}_$AC(e){let t=W.get(e.strings);return void 0===t&&W.set(e.strings,t=new Y(e)),t}k(e){T(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,r=0;for(const i of e)r===t.length?t.push(s=new ee(this.O(P()),this.O(P()),this,this.options)):s=t[r],s._$AI(i),r++;r<t.length&&(this._$AR(s&&s._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=w(e).nextSibling;w(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class te{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,r,i){this.type=1,this._$AH=F,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=F}_$AI(e,t=this,s,r){const i=this.strings;let a=!1;if(void 0===i)e=X(this,e,t,0),a=!N(e)||e!==this._$AH&&e!==V,a&&(this._$AH=e);else{const r=e;let o,n;for(e=i[0],o=0;o<i.length-1;o++)n=X(this,r[s+o],t,o),n===V&&(n=this._$AH[o]),a||=!N(n)||n!==this._$AH[o],n===F?e=F:e!==F&&(e+=(n??"")+i[o+1]),this._$AH[o]=n}a&&!r&&this.j(e)}j(e){e===F?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class se extends te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===F?void 0:e}}class re extends te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==F)}}class ie extends te{constructor(e,t,s,r,i){super(e,t,s,r,i),this.type=5}_$AI(e,t=this){if((e=X(this,e,t,0)??F)===V)return;const s=this._$AH,r=e===F&&s!==F||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,i=e!==F&&(s===F||r);r&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ae{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){X(this,e)}}const oe=x.litHtmlPolyfillSupport;oe?.(Y,ee),(x.litHtmlVersions??=[]).push("3.3.3");const ne=globalThis;class le extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,s)=>{const r=s?.renderBefore??t;let i=r._$litPart$;if(void 0===i){const e=s?.renderBefore??null;r._$litPart$=i=new ee(t.insertBefore(P(),e),e,void 0,s??{})}return i._$AI(e),i})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return V}}le._$litElement$=!0,le.finalized=!0,ne.litElementHydrateSupport?.({LitElement:le});const de=ne.litElementPolyfillSupport;function ce(e){return null==e?"":e<1?`${Math.round(1e3*e)} m`:`${e.toFixed(1)} km`}function pe(e,t){if(!e||"string"!=typeof e)return"";const s=/T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:[+-]\d{2}:\d{2})$/.exec(e);return s?`${s[1]}:${s[2]}`:Number.isNaN(new Date(e).getTime())?"":new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hour12:!1,timeZone:t}).format(new Date(e))}function he(e,t=!1){if("string"!=typeof e)return"";const s=e.trim();return/^https?:\/\//i.test(s)||t&&/^(tel:[+\d\s()-]+$|line:\/\/)/i.test(s)?s:""}function ue(e){if("string"!=typeof e)return"";const t=e.trim();return/^https:\/\/[^\s'"()\\<>]+$/i.test(t)?t:""}function ge(e){const t="number"==typeof e?e:"string"==typeof e&&""!==e.trim()?Number(e):NaN;return Number.isFinite(t)?t:null}de?.({LitElement:le}),(ne.litElementVersions??=[]).push("4.2.2");const me="dine_out_planner";function fe(e,t){return e.connection.sendMessagePromise({type:`${me}/photo`,place_id:t})}const ve=/^[a-z_]{1,32}$/;function _e(e){if(!e)return null;const t=ge(e.duration_s);if(null===t)return null;const s=["green","yellow","red"].includes(e.traffic_level)?e.traffic_level:"green";return{duration_s:t,static_duration_s:ge(e.static_duration_s)??t,distance_m:ge(e.distance_m)??0,delay_s:ge(e.delay_s)??0,traffic_level:s,fetched_at:String(e.fetched_at??"")}}function be(e){const t=e.links??{},s=he(t.maps);let r=he(t.reserve,!0),i=t.reserve_kind;return r||(r=s,i="maps"),{...e,name:String(e.name??""),cuisine:"string"==typeof e.cuisine&&ve.test(e.cuisine)?e.cuisine:"restaurant",note:null==e.note?null:String(e.note),rating:ge(e.rating),rating_count:ge(e.rating_count),distance_km:ge(e.distance_km),route:_e(e.route),week:Array.isArray(e.week)?e.week:[],photo:ue(e.photo)||null,links:{...t,nav_google:he(t.nav_google),nav_waze:he(t.nav_waze)||null,maps:s,website:he(t.website)||null,call:he(t.call,!0)||null,reserve:r,reserve_kind:["own","website","call","maps"].includes(i)?i:"maps"}}}function $e(e){return e?{...e,name:String(e.name??""),summary:String(e.summary??""),nav:he(e.nav),route:_e(e.route),alternatives:Array.isArray(e.alternatives)?e.alternatives.map(e=>({place_id:String(e.place_id),name:String(e.name)})):[]}:null}function ye(e){return{...e,name:String(e.name??""),cuisine:"string"==typeof e.cuisine&&ve.test(e.cuisine)?e.cuisine:"restaurant",rating:ge(e.rating),distance_km:ge(e.distance_km)}}function xe(e,t=20,s="bi"){return B`<img class=${s} src=${`/dine_out_planner/icons/${e}.svg`} width=${t} height=${t} alt="" aria-hidden="true" loading="lazy" decoding="async" />`}const we=e=>L`<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`,ke={restaurant:we(L`<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1.5-3 4-3 7h3"/>`),italian:we(L`<path d="M3 12h18a9 6 0 0 1-18 0Z"/><path d="M8 12c0-3 2-4 4-4s4 1 4 4M12 8V4M9 5l3 3 3-3"/>`),pizza:we(L`<path d="M12 21 3.5 6.5a12 12 0 0 1 17 0Z"/><circle cx="10" cy="10" r="1.2"/><circle cx="14" cy="13" r="1.2"/><circle cx="12" cy="16.5" r="1"/>`),thai:we(L`<path d="M3 11h18a9 7 0 0 1-18 0Z"/><path d="M7 11c1-2 2-2 3 0s2 2 3 0 2-2 3 0M14 3l6 6M17 2l5 5"/>`),chinese:we(L`<path d="M3 11h18a9 7 0 0 1-18 0Z"/><path d="M8 11V8h8v3M12 8V5"/>`),japanese:we(L`<rect x="4" y="9" width="16" height="7" rx="3.5"/><circle cx="8" cy="12.5" r="1.4"/><circle cx="12" cy="12.5" r="1.4"/><circle cx="16" cy="12.5" r="1.4"/><path d="M6 19h12"/>`),sushi:we(L`<ellipse cx="12" cy="9" rx="7" ry="3"/><path d="M5 9v6c0 1.7 3.1 3 7 3s7-1.3 7-3V9"/><ellipse cx="12" cy="9" rx="3" ry="1.2"/>`),indian:we(L`<path d="M4 13h16l-2 5H6Z"/><path d="M9 10c0-2 1.5-2 1.5-4M13.5 10c0-2 1.5-2 1.5-4"/>`),mexican:we(L`<path d="M3 17a9 9 0 0 1 18 0Z"/><path d="M7 14c1-1 2 0 3-1s2 0 3-1 2 0 3-1"/>`),spanish:we(L`<ellipse cx="12" cy="14" rx="9" ry="5"/><path d="M3 14h18M8 12l1.5 1M14 11l2 1.5M11 15.5l1 .8"/>`),french:we(L`<path d="M4 15c2-6 14-6 16 0-3 3-13 3-16 0Z"/><path d="M8 13c1-2 7-2 8 0"/>`),korean:we(L`<path d="M4 10h16l-1.5 8h-13Z"/><path d="M8 7c2-2 6-2 8 0M12 10v8"/>`),vietnamese:we(L`<path d="M3 12h18a9 7 0 0 1-18 0Z"/><path d="M8 12c0-2 1-3 2-3M16 12c0-2-1-3-2-3M12 5v3"/>`),seafood:we(L`<path d="M3 12c3-5 10-6 15 0-5 6-12 5-15 0Z"/><path d="m18 12 3-3v6Z"/><circle cx="8" cy="11" r=".8"/>`),steak:we(L`<path d="M5 9c2-5 12-5 14 1 1 4-2 9-8 8-5-1-7-5-6-9Z"/><circle cx="14" cy="10" r="2"/>`),burger:we(L`<path d="M4 10a8 5 0 0 1 16 0Z"/><path d="M3.5 13h17M4 16h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/>`),vegetarian:we(L`<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14Z"/><path d="M5 19 13 11"/>`),cafe:we(L`<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3c0 2 1 2 1 4M12 3c0 2 1 2 1 4"/>`),bakery:we(L`<path d="M4 15c0-5 3-9 8-9s8 4 8 9c-2 2-14 2-16 0Z"/><path d="M9 8.5 10 15M15 8.5 14 15"/>`),bar:we(L`<path d="M5 4h14l-7 8Z"/><path d="M12 12v8M8 20h8M15 7l3-4"/>`)};function Ae(e){return ke[e??""]??ke.restaurant}const Me={heart:e=>we(L`<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill=${e?"currentColor":"none"}/>`),car:we(L`<path d="M4 15v-3l2-5h12l2 5v3M4 15h16v3h-3v-2H7v2H4Z"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>`),pin:we(L`<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11Z"/><circle cx="12" cy="10" r="2"/>`),nav:we(L`<path d="m3 11 18-8-8 18-2-8Z"/>`),phone:we(L`<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>`),calendar:we(L`<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>`),search:we(L`<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>`),star:we(L`<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" fill="currentColor" stroke="none"/>`),map:we(L`<path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2Z"/><path d="M9 4v14M15 6v14"/>`),close:we(L`<path d="M6 6l12 12M18 6 6 18"/>`)},Ee=a`
  :host {
    --dop-gold: var(--dine-out-gold, #d6a84e);
    --dop-gold-soft: color-mix(in srgb, var(--dop-gold) 22%, transparent);
    --dop-green: var(--dine-out-open, #63c48f);
    --dop-amber: var(--dine-out-soon, #eba43e);
    --dop-red: var(--dine-out-closed, #e2654f);
    --dop-muted: var(--secondary-text-color, #9a9083);
    --dop-text: var(--primary-text-color, #f3ece1);
    --dop-night: var(--ha-card-background, var(--card-background-color, #1b1612));
    --dop-glass: color-mix(in srgb, var(--dop-night) 72%, transparent);
    --dop-glass-edge: color-mix(in srgb, var(--dop-gold) 28%, transparent);
    --dop-radius-lg: 22px;
    --dop-radius-md: 14px;
    --dop-radius-sm: 9px;
    --dop-serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
    --dop-sans: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, system-ui, sans-serif));
    color: var(--dop-text);
    font-family: var(--dop-sans);
  }
  :host(.dinner) {
    --dop-gold: var(--dine-out-gold, #e6b65a);
    --dop-glass-edge: color-mix(in srgb, var(--dop-gold) 42%, transparent);
  }
  a,
  button {
    font: inherit;
    color: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--dop-gold);
    outline-offset: 2px;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid var(--dop-glass-edge);
    background: color-mix(in srgb, var(--dop-night) 55%, transparent);
    text-decoration: none;
    cursor: pointer;
    font-size: 0.86rem;
    white-space: nowrap;
  }
  .btn.primary {
    background: var(--dop-gold);
    border-color: var(--dop-gold);
    color: #1d150b;
    font-weight: 600;
  }
  .btn:hover {
    border-color: var(--dop-gold);
  }
  img.bi {
    flex: none;
    height: auto;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
`;class Se extends le{constructor(){super(...arguments),this.route=null}render(){const e=this.route;if(!e)return B``;const t=Math.max(e.duration_s,1),s=Math.min(e.static_duration_s,t)/t*100;return B`<div style="--c:${function(e){switch(e){case"green":return"var(--dop-green)";case"yellow":return"var(--dop-amber)";case"red":return"var(--dop-red)";default:return"var(--dop-muted)"}}(e.traffic_level)}">
      <div class="row"><span>${function(e){const t=Math.max(1,Math.round(e/60));return t<60?`${t} min`:`${Math.floor(t/60)} h ${String(t%60).padStart(2,"0")}`}(e.duration_s)} drive</span><span>${e.delay_s>=60?`+${Math.round(e.delay_s/60)} min traffic`:"no delay"}</span></div>
      <div class="track"><span class="base" style="width:${s}%"></span><span class="delay" style="width:${100-s}%"></span></div>
    </div>`}}Se.properties={route:{attribute:!1}},Se.styles=a`
    :host {
      display: block;
    }
    .row {
      display: flex;
      justify-content: space-between;
      font-size: 0.82rem;
      margin-bottom: 5px;
    }
    .track {
      display: flex;
      height: 6px;
      border-radius: 3px;
      overflow: hidden;
      background: color-mix(in srgb, var(--dop-muted) 18%, transparent);
    }
    .base {
      background: color-mix(in srgb, var(--dop-text) 55%, transparent);
    }
    .delay {
      background: var(--c);
      box-shadow: 0 0 8px var(--c);
      animation: grow 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) both;
      transform-origin: left;
    }
    @keyframes grow {
      from {
        transform: scaleX(0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .delay {
        animation: none;
      }
    }
  `,customElements.get("dop-traffic-bar")||customElements.define("dop-traffic-bar",Se);class Ce extends le{constructor(){super(...arguments),this.event=null,this.fav=null,this.photo=null,this._now=Date.now()}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._now=Date.now(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}_focus(e){this.dispatchEvent(new CustomEvent("focus-place",{detail:e,bubbles:!0,composed:!0}))}render(){const e=$e(this.event);if(!e)return F;const t=ue(this.photo),s=new Date(e.start).getTime();if(s-this._now>864e5||new Date(e.end).getTime()<this._now)return F;const r=this.timeZone,i=e.leave_by?new Date(e.leave_by):null,a=i?Math.max(0,Math.min(1,(i.getTime()-this._now)/108e5)):0,o=2*Math.PI*46;let n;switch(e.status){case"closed":n={c:"var(--dop-red)",text:"⛔ Closed that day"};break;case"closes_early":{const t=e.closes_at?Math.round((new Date(e.closes_at).getTime()-s)/6e4):0;n={c:"var(--dop-amber)",text:`⚠ Closes ${pe(e.closes_at,r)}, ${t} min after arrival`};break}case"special_hours":n={c:"var(--dop-amber)",text:"⚠ Special hours that day"};break;case"unknown":n={c:"var(--dop-muted)",text:"Hours not listed on Google"};break;default:n={c:"var(--dop-green)",text:"✅ Open at that time"}}const l=this.fav?be(this.fav).links:null;return B`<section class="banner" aria-label="Next dine out">
      ${t?B`<div class="bg" style="background-image:url('${t}')"></div>`:F}
      <div class="count">
        <svg viewBox="0 0 104 104" width="104" height="104"><circle class="bg-c" cx="52" cy="52" r=${46}></circle><circle class="fg-c" cx="52" cy="52" r=${46} stroke-dasharray=${o} stroke-dashoffset=${o*(1-a)}></circle></svg>
        <div>
          <div class="big">${i?function(e,t=new Date){const s=e.getTime()-t.getTime();if(s<=0)return"now";const r=Math.floor(s/6e4);return`${Math.floor(r/60)}:${String(r%60).padStart(2,"0")}`}(i,new Date(this._now)):pe(e.start,r)}</div>
          <div class="small">${i?i.getTime()>this._now?"until you leave":"leave":"table time"}</div>
        </div>
      </div>
      <div class="info">
        <h2>${xe("dinner-evening",30,"bi head")}${e.name}</h2>
        <div class="when">${e.summary}, ${new Intl.DateTimeFormat("en-GB",{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:r}).format(new Date(e.start))}${i?`, leave by ${pe(e.leave_by,r)}`:""}</div>
        <div class="pill" style="--c:${n.c}">${n.text}</div>
        ${e.route?B`<dop-traffic-bar .route=${e.route}></dop-traffic-bar>`:F}
        <div class="actions">
          ${e.nav?B`<a class="btn primary" href=${e.nav} target="_blank" rel="noopener noreferrer">${Me.nav} Navigate</a>`:F}
          ${l&&l.reserve?B`<a class="btn" href=${l.reserve} target="_blank" rel="noopener noreferrer">${"call"===l.reserve_kind?Me.phone:Me.calendar}
                ${"call"===l.reserve_kind?"Call":"maps"===l.reserve_kind?"Maps":"Reserve"}</a>`:F}
        </div>
      </div>
      ${e.alternatives.length?B`<div class="alts"><span>Open instead</span>${e.alternatives.map(e=>B`<button class="alt" @click=${()=>this._focus(e.place_id)}>${e.name}</button>`)}</div>`:F}
    </section>`}}Ce.properties={event:{attribute:!1},fav:{attribute:!1},photo:{attribute:!1},timeZone:{attribute:!1},_now:{state:!0}},Ce.styles=[Ee,a`
      .banner {
        position: relative;
        overflow: hidden;
        border-radius: var(--dop-radius-lg);
        border: 1px solid var(--dop-glass-edge);
        background: radial-gradient(120% 140% at 0% 0%, var(--dop-gold-soft), transparent 60%), var(--dop-glass);
        padding: 18px;
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 18px;
        align-items: center;
        isolation: isolate;
      }
      .bg {
        position: absolute;
        inset: 0;
        z-index: -1;
        background-size: cover;
        background-position: center;
        opacity: 0.22;
        filter: blur(6px) saturate(1.2);
        transform: scale(1.1);
      }
      .count {
        position: relative;
        width: 104px;
        height: 104px;
        display: grid;
        place-items: center;
        text-align: center;
      }
      .count svg {
        position: absolute;
        inset: 0;
        transform: rotate(-90deg);
      }
      .count circle {
        fill: none;
        stroke-width: 4;
      }
      .count .bg-c {
        stroke: color-mix(in srgb, var(--dop-muted) 20%, transparent);
      }
      .count .fg-c {
        stroke: var(--dop-gold);
        stroke-linecap: round;
        filter: drop-shadow(0 0 6px var(--dop-gold));
      }
      .big {
        font-family: var(--dop-serif);
        font-size: 1.7rem;
        font-weight: 600;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }
      .small {
        font-size: 0.72rem;
        color: var(--dop-muted);
        margin-top: 4px;
      }
      .info {
        max-width: 560px;
      }
      h2 {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0;
        font-family: var(--dop-serif);
        font-weight: 600;
        font-size: 1.4rem;
        line-height: 1.2;
      }
      .when {
        color: var(--dop-muted);
        font-size: 0.86rem;
        margin: 2px 0 10px;
      }
      .pill {
        display: inline-flex;
        gap: 6px;
        align-items: center;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.82rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--c) 18%, transparent);
        color: var(--c);
        margin-bottom: 12px;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
      }
      .actions svg {
        width: 16px;
        height: 16px;
      }
      .alts {
        grid-column: 1 / -1;
        display: flex;
        gap: 8px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        padding-bottom: 2px;
      }
      .alts span {
        color: var(--dop-muted);
        font-size: 0.82rem;
        align-self: center;
        white-space: nowrap;
      }
      .alt {
        scroll-snap-align: start;
        border-radius: var(--dop-radius-md);
        border: 1px solid color-mix(in srgb, var(--dop-green) 45%, transparent);
        padding: 8px 12px;
        background: color-mix(in srgb, var(--dop-green) 10%, transparent);
        cursor: pointer;
        white-space: nowrap;
      }
      @container (max-width: 420px) {
        .banner {
          grid-template-columns: 1fr;
          justify-items: start;
        }
      }
    `],customElements.get("dop-event-banner")||customElements.define("dop-event-banner",Ce);class ze extends le{constructor(){super(...arguments),this.hours=null,this.icon="restaurant",this.size=52}render(){const e=this.hours?.status??"unknown",t=2*Math.PI*22,s="opens_soon"===e?.08:(r=this.hours)&&(r.is_open||["open","closing_soon","special_hours_today"].includes(r.status))?r.fraction_remaining??1:0;var r;return B`<div class="ring s-${e}" style="width:${this.size}px;height:${this.size}px" role="img" aria-label=${e.replace(/_/g," ")}>
      ${L`<svg class="track" viewBox="0 0 50 50" width="100%" height="100%"><circle class="bg" cx="25" cy="25" r=${22}></circle><circle class="fg" cx="25" cy="25" r=${22} stroke-dasharray=${t} stroke-dashoffset=${t*(1-s)}></circle></svg>`}
      <span class="glyph">${Ae(this.icon)}</span>
    </div>`}}function Pe(e){if(!e)return null;const[t,s]=e.split(":").map(Number);return 60*t+s}ze.properties={hours:{attribute:!1},icon:{},size:{type:Number}},ze.styles=a`
    :host {
      display: inline-block;
      flex: none;
    }
    .ring {
      position: relative;
      display: grid;
      place-items: center;
      color: var(--dop-muted);
    }
    svg.track {
      position: absolute;
      inset: 0;
      transform: rotate(-90deg);
    }
    circle {
      fill: none;
      stroke-width: 3.2;
      stroke-linecap: round;
    }
    .bg {
      stroke: color-mix(in srgb, var(--dop-muted) 22%, transparent);
    }
    .fg {
      stroke: var(--c, var(--dop-muted));
      transition: stroke-dashoffset 900ms cubic-bezier(0.2, 0.8, 0.2, 1);
      filter: drop-shadow(0 0 4px var(--c, transparent));
    }
    .glyph {
      width: 52%;
      height: 52%;
      color: var(--c, var(--dop-muted));
    }
    .s-open,
    .s-special_hours_today {
      --c: var(--dop-green);
    }
    .s-closing_soon,
    .s-opens_soon {
      --c: var(--dop-amber);
    }
    .s-closed,
    .s-temporarily_closed,
    .s-permanently_closed {
      --c: var(--dop-red);
      opacity: 0.75;
    }
    .s-closed .glyph,
    .s-unknown .glyph {
      color: var(--dop-muted);
    }
    .s-open .fg,
    .s-special_hours_today .fg {
      animation: breathe 3.6s ease-in-out infinite;
    }
    @keyframes breathe {
      50% {
        filter: drop-shadow(0 0 9px var(--c));
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .fg {
        animation: none !important;
        transition: none;
      }
    }
  `,customElements.get("dop-open-ring")||customElements.define("dop-open-ring",ze);class Ne extends le{constructor(){super(...arguments),this.days=[]}render(){return B`<div class="band">
      ${this.days.map(e=>{const t=Pe(e.open);let s=Pe(e.close);null!==t&&null!==s&&s<=t&&(s=1440);const r=null!==t?t/1440*100:0,i=null!==t&&null!==s?(s-t)/1440*100:0,a=e.known&&null===t,o=a?`${e.weekday}: closed`:e.known?`${e.weekday}: ${e.open} – ${e.close}`:`${e.weekday}: hours unknown`;return B`<div class="day ${e.today?"today":""} ${e.special?"special":""} ${a?"closed":""}" title=${o}>
          <div class="bar">${i?B`<span class="fill" style="left:${r}%;width:${i}%"></span>`:""}</div>
          <span>${e.weekday.slice(0,2)}${e.special?B`<span class="star" aria-label="special hours">*</span>`:""}</span>
        </div>`})}
    </div>`}}Ne.properties={days:{attribute:!1}},Ne.styles=a`
    :host {
      display: block;
    }
    .band {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
    }
    .day {
      display: grid;
      gap: 3px;
      justify-items: center;
      font-size: 0.66rem;
      color: var(--dop-muted);
    }
    .bar {
      position: relative;
      width: 100%;
      height: 5px;
      border-radius: 3px;
      background: color-mix(in srgb, var(--dop-muted) 18%, transparent);
      overflow: hidden;
    }
    .fill {
      position: absolute;
      top: 0;
      bottom: 0;
      border-radius: 3px;
      background: color-mix(in srgb, var(--dop-gold) 70%, transparent);
    }
    .today {
      color: var(--dop-text);
      font-weight: 600;
    }
    .today .fill {
      background: var(--dop-gold);
      box-shadow: 0 0 6px var(--dop-gold);
    }
    .closed .bar {
      background: repeating-linear-gradient(135deg, transparent 0 3px, color-mix(in srgb, var(--dop-muted) 25%, transparent) 3px 5px);
    }
    .star {
      color: var(--dop-amber);
    }
  `,customElements.get("dop-week-band")||customElements.define("dop-week-band",Ne);const Te={own:"Reserve",website:"Reserve",call:"Call",maps:"Maps"};class Oe extends le{constructor(){super(...arguments),this.expanded=!1,this.navApp="google",this.photo=null}_toggle(){this.dispatchEvent(new CustomEvent("toggle",{detail:this.fav.place_id,bubbles:!0,composed:!0}))}_remove(){this.dispatchEvent(new CustomEvent("remove-favourite",{detail:this.fav.place_id,bubbles:!0,composed:!0}))}_nav(){const e=be(this.fav).links;if(!e.nav_google)return F;const t=B`<a class="btn primary nav" href=${e.nav_google} target="_blank" rel="noopener noreferrer">${Me.nav} Navigate</a>`,s=e.nav_waze?B`<a class="btn waze" href=${e.nav_waze} target="_blank" rel="noopener noreferrer">${Me.nav} Waze</a>`:F;return"waze"===this.navApp&&e.nav_waze?B`<a class="btn primary nav" href=${e.nav_waze} target="_blank" rel="noopener noreferrer">${Me.nav} Navigate</a>`:"both"===this.navApp?B`${t}${s}`:t}render(){const e=be(this.fav),t=ue(this.photo)||e.photo,s=e.hours?.status??"unknown",r=e.route,i=r?`var(--dop-${"yellow"===r.traffic_level?"amber":r.traffic_level})`:"var(--dop-muted)",a=["closed","temporarily_closed","permanently_closed"].includes(s),o=e.links,n="call"===o.reserve_kind?Me.phone:"maps"===o.reserve_kind?xe("restaurant-pin",18):xe("reservation-booked",18);return B`<article class=${a?"closedish":""} style="--c:${i}">
      ${t?B`<div class="photo" style="background-image:url('${t}')"></div>`:F}
      <button class="head" @click=${this._toggle} aria-expanded=${this.expanded?"true":"false"}>
        <dop-open-ring .hours=${e.hours} .icon=${e.cuisine}></dop-open-ring>
        <div>
          <h3>${e.name}</h3>
          <div class="sub">${["restaurant"===e.cuisine?"":e.cuisine.charAt(0).toUpperCase()+e.cuisine.slice(1).replace(/_/g," "),ce(e.distance_km)].filter(Boolean).join(", ")}</div>
          <div class="status s-${s}">${function(e,t){const s=e.hours;if(!s)return"Hours not loaded yet";switch(s.status){case"open":return s.closes_at?`Open until ${pe(s.closes_at,t)}`:"Open 24 hours";case"special_hours_today":return s.closes_at?`Special hours, open until ${pe(s.closes_at,t)}`:"Special hours today";case"closing_soon":return`Closes ${pe(s.closes_at,t)}`;case"opens_soon":return`Opens ${pe(s.opens_at,t)}`;case"closed":return s.opens_at?`Closed, opens ${pe(s.opens_at,t)}`:"Closed";case"temporarily_closed":return"Temporarily closed";case"permanently_closed":return"Permanently closed";default:return"Hours not listed on Google"}}(e,this.timeZone)}</div>
        </div>
        <div class="right">
          ${null!==e.rating?B`<span class="rating">${Me.star}${e.rating.toFixed(1)}</span>`:F}
          ${r?B`<span class="drive">${xe("drive-parking",18)}<span class="dot"></span>${Math.max(1,Math.round(r.duration_s/60))} min
                ${r.delay_s>=60?B`<span class="delay">+${Math.round(r.delay_s/60)}</span>`:F}</span>`:F}
        </div>
      </button>
      <dop-week-band .days=${e.week}></dop-week-band>
      ${this.expanded?B`<div class="more">
            ${e.note?B`<div class="note">${e.note}</div>`:F}
            ${r?B`<dop-traffic-bar .route=${r}></dop-traffic-bar>`:F}
            ${e.week.length?B`<div class="hours">
                  ${e.week.map(e=>B`<span class=${e.today?"t":""}>${e.weekday}${e.special?" *":""}</span><span class=${e.today?"t":""}
                        >${e.known?e.open?`${e.open} – ${e.close}`:"closed":"unknown"}</span
                      >`)}
                </div>`:F}
            ${e.address?B`<div class="sub">${e.address}</div>`:F}
            <div class="actions">
              ${this._nav()}
              ${o.reserve?B`<a class="btn reserve" href=${o.reserve} target="_blank" rel="noopener noreferrer">${n} ${Te[o.reserve_kind]}</a>`:F}
              ${o.call&&"call"!==o.reserve_kind?B`<a class="btn" href=${o.call}>${Me.phone} Call</a>`:F}
              ${"maps"!==o.reserve_kind&&o.maps?B`<a class="btn" href=${o.maps} target="_blank" rel="noopener noreferrer">${xe("restaurant-pin",18)} Maps</a>`:F}
              <button class="btn unfav" @click=${this._remove} aria-label="Remove from favourites" title="Remove from favourites">${Me.heart(!0)}</button>
            </div>
          </div>`:F}
    </article>`}}Oe.properties={fav:{attribute:!1},expanded:{type:Boolean,reflect:!0},navApp:{attribute:!1},photo:{attribute:!1},timeZone:{attribute:!1}},Oe.styles=[Ee,a`
      :host {
        display: block;
      }
      article {
        position: relative;
        overflow: hidden;
        border-radius: var(--dop-radius-lg);
        border: 1px solid var(--dop-glass-edge);
        background: var(--dop-glass);
        backdrop-filter: blur(14px) saturate(1.2);
        isolation: isolate;
      }
      .photo {
        position: absolute;
        inset: 0;
        z-index: -1;
        background-size: cover;
        background-position: center;
        opacity: 0.38;
        filter: saturate(1.1);
        mask-image: linear-gradient(100deg, transparent 15%, #000 85%);
      }
      .closedish .photo {
        opacity: 0.16;
        filter: grayscale(0.8);
      }
      .head {
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: 14px;
        align-items: center;
        padding: 14px 16px 10px;
        cursor: pointer;
        background: none;
        border: 0;
        width: 100%;
        text-align: left;
      }
      h3 {
        margin: 0;
        font-family: var(--dop-serif);
        font-weight: 600;
        font-size: 1.18rem;
        line-height: 1.2;
        letter-spacing: 0.005em;
      }
      .sub {
        margin-top: 3px;
        font-size: 0.82rem;
        color: var(--dop-muted);
      }
      .status {
        margin-top: 4px;
        font-size: 0.86rem;
      }
      .s-open,
      .s-special_hours_today {
        color: var(--dop-green);
      }
      .s-closing_soon,
      .s-opens_soon {
        color: var(--dop-amber);
      }
      .s-closed,
      .s-temporarily_closed,
      .s-permanently_closed {
        color: var(--dop-red);
      }
      .right {
        display: grid;
        justify-items: end;
        gap: 6px;
        font-size: 0.82rem;
      }
      .rating {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        color: var(--dop-gold);
      }
      .rating svg,
      .drive svg {
        width: 14px;
        height: 14px;
      }
      .drive {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--c);
        box-shadow: 0 0 6px var(--c);
      }
      .delay {
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--c) 22%, transparent);
        color: var(--c);
      }
      dop-week-band {
        padding: 0 16px 14px;
      }
      .more {
        display: grid;
        gap: 12px;
        padding: 0 16px 16px;
        animation: open 260ms ease-out;
      }
      @keyframes open {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
      }
      .note {
        font-family: var(--dop-serif);
        font-style: italic;
        color: var(--dop-muted);
        font-size: 0.92rem;
      }
      .hours {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 2px 14px;
        font-size: 0.84rem;
      }
      .hours .t {
        color: var(--dop-text);
        font-weight: 600;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .actions svg {
        width: 16px;
        height: 16px;
      }
      .unfav {
        margin-left: auto;
        color: var(--dop-gold);
        border-color: transparent;
        background: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .more {
          animation: none;
        }
      }
    `],customElements.get("dop-fav-tile")||customElements.define("dop-fav-tile",Oe);const He=["italian","thai","japanese","seafood","steak","mexican","indian","cafe","bar"];class Ue extends le{constructor(){super(...arguments),this.cuisines=[],this.results=null,this.busy=!1,this.error=null,this._query="",this._openNow=!1,this._radius=5,this._cycleRadius=()=>{const e=[2,5,10,30];this._radius=e[(e.indexOf(this._radius)+1)%e.length]},this._onInput=e=>{this._query=e.target.value},this._key=e=>{"Enter"===e.key&&(e.preventDefault(),this._emit())}}_emit(e=this._query){const t=e.trim();t&&this.dispatchEvent(new CustomEvent("search",{detail:{query:t,openNow:this._openNow,radius:this._radius},bubbles:!0,composed:!0}))}_chip(e){this._query=e.label,this._emit(e.label)}_clear(){this._query="",this.dispatchEvent(new CustomEvent("clear-search",{bubbles:!0,composed:!0}))}_add(e){this.dispatchEvent(new CustomEvent("add-favourite",{detail:e,bubbles:!0,composed:!0}))}render(){const e=He.map(e=>this.cuisines.find(t=>t.tag===e)).filter(Boolean);return B`<div class="box" role="search">
        ${Me.search}
        <input .value=${this._query} @input=${this._onInput} @keydown=${this._key} placeholder="Find a restaurant or a cuisine" aria-label="Find a restaurant or a cuisine" enterkeyhint="search" />
        <button type="button" class="close" ?hidden=${!(this.results||this._query)} @click=${this._clear} aria-label="Clear search">${Me.close}</button>
      </div>
      <div class="chips">
          <button type="button" class="chip radius" aria-label=${`Search radius ${this._radius} km, tap to change`} @click=${this._cycleRadius}>${this._radius} km</button>
          <button type="button" class="chip" aria-pressed=${this._openNow?"true":"false"} @click=${()=>this._openNow=!this._openNow}>Open now</button>
          <span class="sep" aria-hidden="true"></span>
        ${e.map(e=>B`<button class="chip" aria-pressed=${this._query===e.label?"true":"false"} @click=${()=>this._chip(e)}>
            ${Ae(e.icon)}${e.label}
          </button>`)}
      </div>
      ${this.busy?B`<div class="results"><div class="msg">Searching nearby…</div></div>`:this.error?B`<div class="results"><div class="msg">${this.error}</div></div>`:this.results?B`<div class="results">
                ${this.results.length?this.results.map(ye).map(e=>B`<div class="res">
                        <span class="ic">${Ae(e.cuisine)}</span>
                        <div>
                          <div class="name">${e.name}</div>
                          <div class="meta">
                            ${!0===e.open_now?B`<span class="open">Open now</span>`:!1===e.open_now?B`<span class="shut">Closed now</span>`:"Hours unknown"},
                            ${ce(e.distance_km)}${e.address?`, ${e.address}`:""}
                          </div>
                        </div>
                        <span class="meta">${null!==e.rating?`★ ${e.rating.toFixed(1)}`:""}</span>
                        <button class="heart" @click=${()=>this._add(e)} ?disabled=${e.is_favourite} aria-label=${e.is_favourite?"Already a favourite":`Add ${e.name} to favourites`}>
                          ${Me.heart(e.is_favourite)}
                        </button>
                      </div>`):B`<div class="msg">Nothing found in this radius. Try a larger radius or another word.</div>`}
              </div>`:F}`}}Ue.properties={cuisines:{attribute:!1},results:{attribute:!1},busy:{type:Boolean},error:{attribute:!1},_query:{state:!0},_openNow:{state:!0},_radius:{state:!0}},Ue.styles=[Ee,a`
      :host {
        display: block;
        min-width: 0;
      }
      .box {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px 10px 14px;
        border-radius: 999px;
        border: 1px solid var(--dop-glass-edge);
        background: var(--dop-glass);
        backdrop-filter: blur(12px);
      }
      .box svg {
        width: 18px;
        height: 18px;
        color: var(--dop-muted);
        flex: none;
      }
      input {
        flex: 1;
        min-width: 0;
        border: 0;
        background: none;
        color: var(--dop-text);
        font: inherit;
        font-size: 0.95rem;
        outline: none;
      }
      .chips {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 10px 2px 2px;
        scrollbar-width: none;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid var(--dop-glass-edge);
        background: none;
        cursor: pointer;
        white-space: nowrap;
        font-size: 0.82rem;
      }
      .sep {
        flex: none;
        width: 1px;
        margin: 4px 2px;
        background: var(--dop-glass-edge);
      }
      .chip svg {
        width: 16px;
        height: 16px;
        color: var(--dop-gold);
      }
      .chip[aria-pressed="true"] {
        background: var(--dop-gold-soft);
        border-color: var(--dop-gold);
      }
      .results {
        margin-top: 10px;
        border-radius: var(--dop-radius-md);
        border: 1px solid var(--dop-glass-edge);
        background: var(--dop-glass);
        overflow: hidden;
      }
      .res {
        display: grid;
        grid-template-columns: 22px 1fr auto auto;
        gap: 10px;
        align-items: center;
        padding: 10px 12px;
        border-top: 1px solid color-mix(in srgb, var(--dop-muted) 14%, transparent);
      }
      .res:first-child {
        border-top: 0;
      }
      .res .ic {
        width: 22px;
        height: 22px;
        color: var(--dop-gold);
      }
      .name {
        font-family: var(--dop-serif);
        font-weight: 600;
      }
      .meta {
        font-size: 0.78rem;
        color: var(--dop-muted);
      }
      .open {
        color: var(--dop-green);
      }
      .shut {
        color: var(--dop-red);
      }
      .heart {
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        border: 0;
        background: none;
        color: var(--dop-gold);
        cursor: pointer;
      }
      .heart svg {
        width: 22px;
        height: 22px;
      }
      .msg {
        padding: 12px;
        font-size: 0.86rem;
        color: var(--dop-muted);
      }
      .close[hidden] {
        display: none;
      }
      .close {
        border: 0;
        background: none;
        color: var(--dop-muted);
        cursor: pointer;
        padding: 4px;
        display: grid;
      }
    `],customElements.get("dop-search-bar")||customElements.define("dop-search-bar",Ue);const Re=[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"full",label:"Full"},{value:"compact",label:"Compact (wall panel)"}]}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"nearby",label:"Nearby"},{value:"all",label:"All favourites"}]}}},{name:"show_search",selector:{boolean:{}}},{name:"show_budget",selector:{boolean:{}}}];class Ze extends le{constructor(){super(...arguments),this._config={type:"custom:dine-out-planner-card"}}setConfig(e){this._config=e}_changed(e){this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e.detail.value},bubbles:!0,composed:!0}))}render(){return B`<ha-form
      .hass=${this.hass}
      .data=${{layout:"full",default_tab:"nearby",show_search:!0,show_budget:!0,...this._config}}
      .schema=${Re}
      .computeLabel=${e=>({title:"Title",layout:"Layout",default_tab:"Start tab",show_search:"Show search",show_budget:"Show API budget"}[e.name]??e.name)}
      @value-changed=${this._changed}
    ></ha-form>`}}Ze.properties={hass:{attribute:!1},_config:{state:!0}},customElements.get("dine-out-planner-card-editor")||customElements.define("dine-out-planner-card-editor",Ze);const De="0.1.2";function Ie(){try{return"function"==typeof window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}}class je extends le{constructor(){super(...arguments),this._config={type:"custom:dine-out-planner-card"},this._tab="nearby",this._expanded=null,this._results=null,this._busy=!1,this._error=null,this._photos={},this._requested=new Set,this._reduced=Ie()}static getConfigElement(){return document.createElement("dine-out-planner-card-editor")}static getStubConfig(){return{layout:"full",show_search:!0,show_budget:!0,default_tab:"nearby"}}setConfig(e){this._config={layout:"full",show_search:!0,show_budget:!0,default_tab:"nearby",...e},this._tab=this._config.default_tab??"nearby"}getCardSize(){return"compact"===this._config.layout?4:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._reduced=Ie(),this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(e=>e()).catch(()=>{}),this._unsub=void 0}updated(e){if(e.has("hass")){this._subscribe();const e="below_horizon"===this.hass?.states?.["sun.sun"]?.state;this.classList.toggle("dinner",e)}}_subscribe(){if(this._unsub||!this.hass||!this.isConnected)return;const e=!this._state;var t,s;this._unsub=(t=this.hass,s=e=>{this._state=function(e){return{...e,favourites:(e.favourites??[]).map(be),next_event:$e(e.next_event),radius_km:ge(e.radius_km)??30,budget:{...e.budget,max_pct:Math.max(0,Math.round(ge(e.budget?.max_pct)??0))}}}(e),this._loadPhotos()},t.connection.subscribeMessage(s,{type:`${me}/subscribe`})),this._unsub.then(()=>{e&&this.hass&&function(e,t=!1){return e.connection.sendMessagePromise({type:`${me}/refresh_routes`,force:t})}(this.hass).catch(()=>{})}).catch(()=>{this._unsub=void 0})}_loadPhotos(){if(!this.hass||!this._state)return;for(const e of this._state.favourites)e.photo&&(this._photos={...this._photos,[e.place_id]:e.photo});const e=this._visible().filter(e=>e.has_photo&&!e.photo&&!this._requested.has(e.place_id)).slice(0,12-this._requested.size);for(const t of e)this._requested.add(t.place_id),fe(this.hass,t.place_id).then(e=>this._photos={...this._photos,[t.place_id]:ue(e.url)||null}).catch(()=>{})}_visible(){const e=this._state;if(!e)return[];const t=new Set(e.nearby),s="all"===this._tab?e.favourites:e.favourites.filter(e=>t.has(e.place_id)||!e.known),r=function(e){return[...e].sort((e,t)=>{const s=e.hours?.is_open?0:1,r=t.hours?.is_open?0:1;return s!==r?s-r:(e.distance_km??1e9)-(t.distance_km??1e9)||e.order-t.order})}(s);return"compact"===this._config.layout?r.filter(e=>!1!==e.hours?.is_open).slice(0,3).concat(r.filter(e=>!1===e.hours?.is_open)).slice(0,3):r}async _search(e){if(this.hass){this._busy=!0,this._error=null;try{const t=await function(e,t,s,r){const i={type:`${me}/search`,query:t,open_now:s};return r&&(i.radius_km=r),e.connection.sendMessagePromise(i)}(this.hass,e.detail.query,e.detail.openNow,e.detail.radius);this._results=t.results}catch(e){const t=e?.code;this._error="budget"===t?"Monthly search budget reached. Searching is paused until next month or until you raise the limit in the integration settings.":"Google did not answer. Check the API key in the integration settings and try again.",this._results=null}finally{this._busy=!1}}}async _add(e){if(!this.hass)return;const t=e.detail;this._results=this._results?.map(e=>e.place_id===t.place_id?{...e,is_favourite:!0}:e)??null;try{await(s=this.hass,r=t.place_id,i=t.name,a=t.cuisine,s.connection.sendMessagePromise({type:`${me}/favourite/add`,place_id:r,...i?{name:i}:{},...a?{cuisine:a}:{}}))}catch{this._results=this._results?.map(e=>e.place_id===t.place_id?{...e,is_favourite:!1}:e)??null,this._error=`Could not add ${t.name}. Try again.`}var s,r,i,a}async _remove(e){if(!this.hass)return;const t=this._state?.favourites.find(t=>t.place_id===e.detail);var s,r;t&&!window.confirm(`Remove ${t.name} from your favourites?`)||(await(s=this.hass,r=e.detail,s.connection.sendMessagePromise({type:`${me}/favourite/remove`,place_id:r})),this._expanded=null)}_toggle(e){this._expanded=this._expanded===e.detail?null:e.detail}_focus(e){this._tab="all",this._expanded=e.detail,this.updateComplete.then(()=>{this.shadowRoot?.querySelector(`[data-pid="${CSS.escape(e.detail)}"]`)?.scrollIntoView({behavior:this._reduced?"auto":"smooth",block:"center"})})}_originText(){const e=this._state?.origin;if(!e)return"";const t=this.hass?.states?.["zone.home"]?.attributes?.friendly_name||"Home";return"home"===e.source?`Distances from ${t}`:"gps"===e.source?`Distances from your location (${Math.max(0,Math.round(e.age_min??0))} min ago)`:"Distances from home (no live location)"}_tiles(e){const t=this._state,s=this.hass?.config?.time_zone;return B`<div class="grid">
      ${e.map((e,r)=>B`<dop-fav-tile
          data-pid=${e.place_id}
          class=${this._reduced?"":"anim"}
          style="--i:${r}"
          .fav=${e}
          .expanded=${this._expanded===e.place_id}
          .navApp=${t.nav_app}
          .photo=${this._photos[e.place_id]??e.photo}
          .timeZone=${s}
        ></dop-fav-tile>`)}
    </div>`}render(){const e=this._state,t="compact"===this._config.layout;if(!e)return B`<ha-card><div class="stack"><div class="skeleton"></div><div class="skeleton"></div></div></ha-card>`;const s=this._visible(),r=e.next_event?e.favourites.find(t=>t.place_id===e.next_event.place_id)??null:null,i=e.budget.max_pct;return B`<ha-card
      @toggle=${this._toggle}
      @remove-favourite=${this._remove}
      @focus-place=${this._focus}
      @search=${this._search}
      @clear-search=${()=>(this._results=null,this._error=null)}
      @add-favourite=${this._add}
    >
      <header>
        ${this._config.title?B`<h1>${this._config.title}</h1>`:F}
        <span class="origin">${this._originText()}</span>
      </header>
      <div class="stack">
        <dop-event-banner .event=${e.next_event} .fav=${r} .photo=${r?this._photos[r.place_id]??null:null} .timeZone=${this.hass?.config?.time_zone}></dop-event-banner>
        ${!t&&this._config.show_search?B`<dop-search-bar .cuisines=${e.cuisines} .results=${this._results} .busy=${this._busy} .error=${this._error}></dop-search-bar>`:F}
        ${t?F:B`<div class="tabs" role="tablist">
              <button class="tab" role="tab" aria-selected=${"nearby"===this._tab?"true":"false"} @click=${()=>this._tab="nearby"}>
                Nearby (${e.radius_km} km)
              </button>
              <button class="tab" role="tab" aria-selected=${"all"===this._tab?"true":"false"} @click=${()=>this._tab="all"}>
                All favourites (${e.favourites.length})
              </button>
            </div>`}
        ${s.length?this._tiles(s):B`<div class="empty">
              ${xe("dine-out",64,"bi hero")}
              ${e.favourites.length?B`<strong>No favourites near you.</strong>Switch to All favourites or search for a place around here.`:B`<strong>Start your list.</strong>Search for a restaurant or a cuisine above and tap the heart to keep it here.`}
            </div>`}
      </div>
      ${this._config.show_budget&&!t?B`<footer title="Google Maps API calls this month, highest SKU">
            API budget ${i} %
            <span class="meter ${i>=80?"warn":""}"><span style="width:${Math.min(100,i)}%"></span></span>
          </footer>`:F}
    </ha-card>`}}je.properties={hass:{attribute:!1},_config:{state:!0},_state:{state:!0},_tab:{state:!0},_expanded:{state:!0},_results:{state:!0},_busy:{state:!0},_error:{state:!0},_photos:{state:!0}},je.styles=[Ee,a`
      :host {
        display: block;
        container-type: inline-size;
      }
      ha-card {
        display: block;
        padding: 16px;
        background: var(--ha-card-background, var(--card-background-color));
        overflow: hidden;
      }
      header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      h1 {
        margin: 0;
        font-family: var(--dop-serif);
        font-weight: 600;
        font-size: 1.45rem;
      }
      .origin {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--dop-muted);
        font-size: 0.8rem;
      }
      .origin svg {
        width: 14px;
        height: 14px;
        color: var(--dop-gold);
      }
      .stack {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 14px;
      }
      .tabs {
        display: flex;
        gap: 18px;
        border-bottom: 1px solid color-mix(in srgb, var(--dop-muted) 18%, transparent);
      }
      .tab {
        border: 0;
        background: none;
        padding: 8px 0;
        cursor: pointer;
        color: var(--dop-muted);
        font-size: 0.9rem;
        border-bottom: 2px solid transparent;
        margin-bottom: -1px;
      }
      .tab[aria-selected="true"] {
        color: var(--dop-text);
        border-color: var(--dop-gold);
      }
      .grid {
        display: grid;
        gap: 12px;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
      }
      @container (min-width: 620px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @container (min-width: 980px) {
        .grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      .anim {
        animation: rise 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        animation-delay: calc(var(--i, 0) * 70ms);
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(10px) scale(0.985);
        }
      }
      .skeleton {
        height: 96px;
        border-radius: var(--dop-radius-lg);
        background: linear-gradient(100deg, var(--dop-glass) 30%, var(--dop-gold-soft) 50%, var(--dop-glass) 70%) 0 0 / 300% 100%;
        animation: shimmer 1.6s linear infinite;
      }
      @keyframes shimmer {
        to {
          background-position: -150% 0;
        }
      }
      .empty {
        padding: 22px;
        border-radius: var(--dop-radius-lg);
        border: 1px dashed var(--dop-glass-edge);
        color: var(--dop-muted);
        font-size: 0.9rem;
        line-height: 1.5;
      }
      .empty .hero {
        float: left;
        margin: 0 16px 4px 0;
      }
      .empty strong {
        color: var(--dop-text);
        font-family: var(--dop-serif);
        font-size: 1.05rem;
        display: block;
        margin-bottom: 4px;
      }
      footer {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        align-items: center;
        margin-top: 14px;
        font-size: 0.74rem;
        color: var(--dop-muted);
      }
      .meter {
        width: 64px;
        height: 4px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--dop-muted) 20%, transparent);
        overflow: hidden;
      }
      .meter span {
        display: block;
        height: 100%;
        background: var(--dop-gold);
      }
      .meter.warn span {
        background: var(--dop-amber);
      }
      @media (prefers-reduced-motion: reduce) {
        .anim,
        .skeleton {
          animation: none;
        }
      }
    `],customElements.get("dine-out-planner-card")||customElements.define("dine-out-planner-card",je);const qe=window;qe.customCards=qe.customCards||[],qe.customCards.some(e=>"dine-out-planner-card"===e.type)||qe.customCards.push({type:"dine-out-planner-card",name:"Dine Out Planner",description:"Favourite restaurants with live opening hours, traffic and calendar checks.",preview:!0});export{De as CARD_VERSION,je as DineOutPlannerCard};
