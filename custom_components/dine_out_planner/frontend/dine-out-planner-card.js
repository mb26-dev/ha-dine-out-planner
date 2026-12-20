const e=globalThis,t=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,a=Symbol(),s=new WeakMap;let r=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==a)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const a=this.t;if(t&&void 0===e){const t=void 0!==a&&1===a.length;t&&(e=s.get(a)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&s.set(a,e))}return e}toString(){return this.cssText}};const n=(e,...t)=>{const s=1===e.length?e[0]:t.reduce((t,a,s)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+e[s+1],e[0]);return new r(s,e,a)},i=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const a of e.cssRules)t+=a.cssText;return(e=>new r("string"==typeof e?e:e+"",void 0,a))(t)})(e):e,{is:o,defineProperty:l,getOwnPropertyDescriptor:d,getOwnPropertyNames:c,getOwnPropertySymbols:p,getPrototypeOf:h}=Object,u=globalThis,_=u.trustedTypes,m=_?_.emptyScript:"",g=u.reactiveElementPolyfillSupport,f=(e,t)=>e,v={toAttribute(e,t){switch(t){case Boolean:e=e?m:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let a=e;switch(t){case Boolean:a=null!==e;break;case Number:a=null===e?null:Number(e);break;case Object:case Array:try{a=JSON.parse(e)}catch(e){a=null}}return a}},b=(e,t)=>!o(e,t),y={attribute:!0,type:String,converter:v,reflect:!1,useDefault:!1,hasChanged:b};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let $=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=y){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const a=Symbol(),s=this.getPropertyDescriptor(e,a,t);void 0!==s&&l(this.prototype,e,s)}}static getPropertyDescriptor(e,t,a){const{get:s,set:r}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:s,set(t){const n=s?.call(this);r?.call(this,t),this.requestUpdate(e,n,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??y}static _$Ei(){if(this.hasOwnProperty(f("elementProperties")))return;const e=h(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(f("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(f("properties"))){const e=this.properties,t=[...c(e),...p(e)];for(const a of t)this.createProperty(a,e[a])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,a]of t)this.elementProperties.set(e,a)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const a=this._$Eu(e,t);void 0!==a&&this._$Eh.set(a,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const a=new Set(e.flat(1/0).reverse());for(const e of a)t.unshift(i(e))}else void 0!==e&&t.push(i(e));return t}static _$Eu(e,t){const a=t.attribute;return!1===a?void 0:"string"==typeof a?a:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const a of t.keys())this.hasOwnProperty(a)&&(e.set(a,this[a]),delete this[a]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const a=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((a,s)=>{if(t)a.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const t of s){const s=document.createElement("style"),r=e.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=t.cssText,a.appendChild(s)}})(a,this.constructor.elementStyles),a}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,a){this._$AK(e,a)}_$ET(e,t){const a=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,a);if(void 0!==s&&!0===a.reflect){const r=(void 0!==a.converter?.toAttribute?a.converter:v).toAttribute(t,a.type);this._$Em=e,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(e,t){const a=this.constructor,s=a._$Eh.get(e);if(void 0!==s&&this._$Em!==s){const e=a.getPropertyOptions(s),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:v;this._$Em=s;const n=r.fromAttribute(t,e.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(e,t,a,s=!1,r){if(void 0!==e){const n=this.constructor;if(!1===s&&(r=this[e]),a??=n.getPropertyOptions(e),!((a.hasChanged??b)(r,t)||a.useDefault&&a.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,a))))return;this.C(e,t,a)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:a,reflect:s,wrapped:r},n){a&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),!0!==r||void 0!==n)||(this._$AL.has(e)||(this.hasUpdated||a||(t=void 0),this._$AL.set(e,t)),!0===s&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,a]of e){const{wrapped:e}=a,s=this[t];!0!==e||this._$AL.has(t)||void 0===s||this.C(t,void 0,a,s)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[f("elementProperties")]=new Map,$[f("finalized")]=new Map,g?.({ReactiveElement:$}),(u.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,x=e=>e,k=w.trustedTypes,A=k?k.createPolicy("lit-html",{createHTML:e=>e}):void 0,M="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,C="?"+S,E=`<${C}>`,z=document,P=()=>z.createComment(""),T=e=>null===e||"object"!=typeof e&&"function"!=typeof e,N=Array.isArray,I="[ \t\n\f\r]",H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,R=/-->/g,O=/>/g,D=RegExp(`>|${I}(?:([^\\s"'>=/]+)(${I}*=${I}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),U=/'/g,j=/"/g,Z=/^(?:script|style|textarea|title)$/i,B=e=>(t,...a)=>({_$litType$:e,strings:t,values:a}),q=B(1),F=B(2),L=Symbol.for("lit-noChange"),G=Symbol.for("lit-nothing"),V=new WeakMap,K=z.createTreeWalker(z,129);function W(e,t){if(!N(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==A?A.createHTML(t):t}const J=(e,t)=>{const a=e.length-1,s=[];let r,n=2===t?"<svg>":3===t?"<math>":"",i=H;for(let t=0;t<a;t++){const a=e[t];let o,l,d=-1,c=0;for(;c<a.length&&(i.lastIndex=c,l=i.exec(a),null!==l);)c=i.lastIndex,i===H?"!--"===l[1]?i=R:void 0!==l[1]?i=O:void 0!==l[2]?(Z.test(l[2])&&(r=RegExp("</"+l[2],"g")),i=D):void 0!==l[3]&&(i=D):i===D?">"===l[0]?(i=r??H,d=-1):void 0===l[1]?d=-2:(d=i.lastIndex-l[2].length,o=l[1],i=void 0===l[3]?D:'"'===l[3]?j:U):i===j||i===U?i=D:i===R||i===O?i=H:(i=D,r=void 0);const p=i===D&&e[t+1].startsWith("/>")?" ":"";n+=i===H?a+E:d>=0?(s.push(o),a.slice(0,d)+M+a.slice(d)+S+p):a+S+(-2===d?t:p)}return[W(e,n+(e[a]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),s]};class Y{constructor({strings:e,_$litType$:t},a){let s;this.parts=[];let r=0,n=0;const i=e.length-1,o=this.parts,[l,d]=J(e,t);if(this.el=Y.createElement(l,a),K.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(s=K.nextNode())&&o.length<i;){if(1===s.nodeType){if(s.hasAttributes())for(const e of s.getAttributeNames())if(e.endsWith(M)){const t=d[n++],a=s.getAttribute(e).split(S),i=/([.?@])?(.*)/.exec(t);o.push({type:1,index:r,name:i[2],strings:a,ctor:"."===i[1]?ae:"?"===i[1]?se:"@"===i[1]?re:te}),s.removeAttribute(e)}else e.startsWith(S)&&(o.push({type:6,index:r}),s.removeAttribute(e));if(Z.test(s.tagName)){const e=s.textContent.split(S),t=e.length-1;if(t>0){s.textContent=k?k.emptyScript:"";for(let a=0;a<t;a++)s.append(e[a],P()),K.nextNode(),o.push({type:2,index:++r});s.append(e[t],P())}}}else if(8===s.nodeType)if(s.data===C)o.push({type:2,index:r});else{let e=-1;for(;-1!==(e=s.data.indexOf(S,e+1));)o.push({type:7,index:r}),e+=S.length-1}r++}}static createElement(e,t){const a=z.createElement("template");return a.innerHTML=e,a}}function Q(e,t,a=e,s){if(t===L)return t;let r=void 0!==s?a._$Co?.[s]:a._$Cl;const n=T(t)?void 0:t._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(e),r._$AT(e,a,s)),void 0!==s?(a._$Co??=[])[s]=r:a._$Cl=r),void 0!==r&&(t=Q(e,r._$AS(e,t.values),r,s)),t}class X{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:a}=this._$AD,s=(e?.creationScope??z).importNode(t,!0);K.currentNode=s;let r=K.nextNode(),n=0,i=0,o=a[0];for(;void 0!==o;){if(n===o.index){let t;2===o.type?t=new ee(r,r.nextSibling,this,e):1===o.type?t=new o.ctor(r,o.name,o.strings,this,e):6===o.type&&(t=new ne(r,this,e)),this._$AV.push(t),o=a[++i]}n!==o?.index&&(r=K.nextNode(),n++)}return K.currentNode=z,s}p(e){let t=0;for(const a of this._$AV)void 0!==a&&(void 0!==a.strings?(a._$AI(e,a,t),t+=a.strings.length-2):a._$AI(e[t])),t++}}class ee{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,a,s){this.type=2,this._$AH=G,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=a,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Q(this,e,t),T(e)?e===G||null==e||""===e?(this._$AH!==G&&this._$AR(),this._$AH=G):e!==this._$AH&&e!==L&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>N(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==G&&T(this._$AH)?this._$AA.nextSibling.data=e:this.T(z.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:a}=e,s="number"==typeof a?this._$AC(e):(void 0===a.el&&(a.el=Y.createElement(W(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===s)this._$AH.p(t);else{const e=new X(s,this),a=e.u(this.options);e.p(t),this.T(a),this._$AH=e}}_$AC(e){let t=V.get(e.strings);return void 0===t&&V.set(e.strings,t=new Y(e)),t}k(e){N(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let a,s=0;for(const r of e)s===t.length?t.push(a=new ee(this.O(P()),this.O(P()),this,this.options)):a=t[s],a._$AI(r),s++;s<t.length&&(this._$AR(a&&a._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=x(e).nextSibling;x(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class te{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,a,s,r){this.type=1,this._$AH=G,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=r,a.length>2||""!==a[0]||""!==a[1]?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=G}_$AI(e,t=this,a,s){const r=this.strings;let n=!1;if(void 0===r)e=Q(this,e,t,0),n=!T(e)||e!==this._$AH&&e!==L,n&&(this._$AH=e);else{const s=e;let i,o;for(e=r[0],i=0;i<r.length-1;i++)o=Q(this,s[a+i],t,i),o===L&&(o=this._$AH[i]),n||=!T(o)||o!==this._$AH[i],o===G?e=G:e!==G&&(e+=(o??"")+r[i+1]),this._$AH[i]=o}n&&!s&&this.j(e)}j(e){e===G?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class ae extends te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===G?void 0:e}}class se extends te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==G)}}class re extends te{constructor(e,t,a,s,r){super(e,t,a,s,r),this.type=5}_$AI(e,t=this){if((e=Q(this,e,t,0)??G)===L)return;const a=this._$AH,s=e===G&&a!==G||e.capture!==a.capture||e.once!==a.once||e.passive!==a.passive,r=e!==G&&(a===G||s);s&&this.element.removeEventListener(this.name,this,a),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ne{constructor(e,t,a){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(e){Q(this,e)}}const ie=w.litHtmlPolyfillSupport;ie?.(Y,ee),(w.litHtmlVersions??=[]).push("3.3.3");const oe=globalThis;class le extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,a)=>{const s=a?.renderBefore??t;let r=s._$litPart$;if(void 0===r){const e=a?.renderBefore??null;s._$litPart$=r=new ee(t.insertBefore(P(),e),e,void 0,a??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return L}}le._$litElement$=!0,le.finalized=!0,oe.litElementHydrateSupport?.({LitElement:le});const de=oe.litElementPolyfillSupport;function ce(e){return null==e?"":e<1?`${Math.round(1e3*e)} m`:`${e.toFixed(1)} km`}function pe(e,t){if(!e||"string"!=typeof e)return"";const a=/T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:[+-]\d{2}:\d{2})$/.exec(e);return a?`${a[1]}:${a[2]}`:Number.isNaN(new Date(e).getTime())?"":new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hour12:!1,timeZone:t}).format(new Date(e))}function he(e,t=!1){if("string"!=typeof e)return"";const a=e.trim();return/^https?:\/\//i.test(a)||t&&/^(tel:[+\d\s()-]+$|line:\/\/)/i.test(a)?a:""}function ue(e){if("string"!=typeof e)return"";const t=e.trim();return/^https:\/\/[^\s'"()\\<>]+$/i.test(t)?t:""}function _e(e){const t="number"==typeof e?e:"string"==typeof e&&""!==e.trim()?Number(e):NaN;return Number.isFinite(t)?t:null}de?.({LitElement:le}),(oe.litElementVersions??=[]).push("4.2.2");const me="dine_out_planner";function ge(e,t){return e.connection.sendMessagePromise({type:`${me}/photo`,place_id:t})}const fe=/^[a-z_]{1,32}$/;function ve(e){if(!e)return null;const t=_e(e.duration_s);if(null===t)return null;const a=["green","yellow","red"].includes(e.traffic_level)?e.traffic_level:"green";return{duration_s:t,static_duration_s:_e(e.static_duration_s)??t,distance_m:_e(e.distance_m)??0,delay_s:_e(e.delay_s)??0,traffic_level:a,fetched_at:String(e.fetched_at??"")}}function be(e){const t=e.links??{},a=he(t.maps);let s=he(t.reserve,!0),r=t.reserve_kind;return s||(s=a,r="maps"),{...e,name:String(e.name??""),cuisine:"string"==typeof e.cuisine&&fe.test(e.cuisine)?e.cuisine:"restaurant",note:null==e.note?null:String(e.note),rating:_e(e.rating),rating_count:_e(e.rating_count),distance_km:_e(e.distance_km),route:ve(e.route),week:Array.isArray(e.week)?e.week:[],photo:ue(e.photo)||null,links:{...t,nav_google:he(t.nav_google),nav_waze:he(t.nav_waze)||null,maps:a,website:he(t.website)||null,call:he(t.call,!0)||null,reserve:s,reserve_kind:["own","website","call","maps"].includes(r)?r:"maps"}}}function ye(e){return e?{...e,name:String(e.name??""),summary:String(e.summary??""),nav:he(e.nav),route:ve(e.route),alternatives:Array.isArray(e.alternatives)?e.alternatives.map(e=>({place_id:String(e.place_id),name:String(e.name)})):[]}:null}function $e(e){return{...e,name:String(e.name??""),cuisine:"string"==typeof e.cuisine&&fe.test(e.cuisine)?e.cuisine:"restaurant",rating:_e(e.rating),distance_km:_e(e.distance_km)}}function we(e,t=20,a="bi"){return q`<img class=${a} src=${`/dine_out_planner/icons/${e}.svg`} width=${t} height=${t} alt="" aria-hidden="true" loading="lazy" decoding="async" />`}const xe={en:{home:"Home",origin_home:"Distances from {home}",origin_gps:"Distances from your location ({min} min ago)",origin_none:"Distances from home (no live location)",tab_nearby:"Nearby ({km} km)",tab_all:"All favourites ({n})",empty_near_title:"No favourites near you.",empty_near_body:"Switch to All favourites or search for a place around here.",empty_open_title:"Nothing open nearby right now.",empty_open_body:"Your favourites nearby are all closed at the moment.",empty_start_title:"Start your list.",empty_start_body:"Search for a restaurant or a cuisine above and tap the heart to keep it here.",budget:"API budget {pct} %",budget_hint:"Google Maps API calls this month, highest SKU",err_budget:"Monthly search budget reached. Searching is paused until next month or until you raise the limit in the integration settings.",err_google:"Google did not answer. Check the API key in the integration settings and try again.",err_add:"Could not add {name}. Try again.",confirm_remove:"Remove {name} from your favourites?",hours_not_loaded:"Hours not loaded yet",open_until:"Open until {t}",open_24:"Open 24 hours",special_until:"Special hours, open until {t}",special_today:"Special hours today",closes_at:"Closes {t}",opens_at:"Opens {t}",closed_opens:"Closed, opens {t}",closed:"Closed",temp_closed:"Temporarily closed",perm_closed:"Permanently closed",hours_not_listed:"Hours not listed on Google",day_closed:"closed",day_unknown:"unknown",day_hours_unknown:"hours unknown",special_hours:"special hours",navigate:"Navigate",reserve:"Reserve",call:"Call",maps:"Maps",remove_fav:"Remove from favourites",minutes:"{n} min",hours_minutes:"{h} h {m}",trip_drive:"{d} drive",trip_two_wheeler:"{d} ride",trip_walk:"{d} walk",traffic_delay:"+{n} min traffic",no_delay:"no delay",next_dine_out:"Next dine out",pill_closed:"Closed that day",pill_closes_early:"Closes {t}, {n} min after arrival",pill_special:"Special hours that day",pill_open:"Open at that time",until_leave:"until you leave",leave:"leave",table_time:"table time",leave_by:"leave by {t}",now:"now",open_instead:"Open instead",search_placeholder:"Find a restaurant or a cuisine",clear_search:"Clear search",radius_hint:"Search radius {km} km, tap to change",open_now:"Open now",closed_now:"Closed now",hours_unknown:"Hours unknown",searching:"Searching nearby…",already_fav:"Already a favourite",add_fav:"Add {name} to favourites",nothing_found:"Nothing found in this radius. Try a larger radius or another word.",ed_title:"Title",ed_layout:"Layout",ed_layout_full:"Full",ed_layout_compact:"Compact (wall panel)",ed_start_tab:"Start tab",ed_tab_nearby:"Nearby",ed_tab_all:"All favourites",ed_show_search:"Show search",ed_show_budget:"Show API budget",ed_language:"Language",ed_language_auto:"Same as Home Assistant",ed_frame:"Frame",ed_frame_default:"Theme default",ed_frame_gold:"Gold glow",c_italian:"Italian",c_pizza:"Pizza",c_thai:"Thai",c_japanese:"Japanese",c_sushi:"Sushi",c_chinese:"Chinese",c_indian:"Indian",c_mexican:"Mexican",c_spanish:"Spanish",c_french:"French",c_korean:"Korean",c_vietnamese:"Vietnamese",c_seafood:"Seafood",c_steak:"Steak",c_burger:"Burger",c_vegetarian:"Vegetarian",c_cafe:"Café",c_bakery:"Bakery",c_bar:"Bar",c_restaurant:"Restaurant"},de:{home:"Zuhause",origin_home:"Entfernungen ab {home}",origin_gps:"Entfernungen ab deinem Standort (vor {min} Min.)",origin_none:"Entfernungen ab Zuhause (kein Live-Standort)",tab_nearby:"In der Nähe ({km} km)",tab_all:"Alle Favoriten ({n})",empty_near_title:"Keine Favoriten in deiner Nähe.",empty_near_body:"Wechsle zu „Alle Favoriten“ oder suche nach einem Lokal in der Umgebung.",empty_open_title:"Gerade hat in der Nähe nichts offen.",empty_open_body:"Deine Favoriten in der Nähe sind im Moment alle geschlossen.",empty_start_title:"Leg deine Liste an.",empty_start_body:"Suche oben nach einem Restaurant oder einer Küche und tippe auf das Herz, um es hier zu behalten.",budget:"API-Budget {pct} %",budget_hint:"Google-Maps-API-Aufrufe in diesem Monat, höchste SKU",err_budget:"Monatliches Suchbudget erreicht. Die Suche pausiert bis zum nächsten Monat oder bis du das Limit in den Integrationseinstellungen erhöhst.",err_google:"Google hat nicht geantwortet. Prüfe den API-Schlüssel in den Integrationseinstellungen und versuche es erneut.",err_add:"{name} konnte nicht hinzugefügt werden. Versuche es erneut.",confirm_remove:"{name} aus deinen Favoriten entfernen?",hours_not_loaded:"Öffnungszeiten noch nicht geladen",open_until:"Geöffnet bis {t}",open_24:"24 Stunden geöffnet",special_until:"Sonderöffnungszeiten, geöffnet bis {t}",special_today:"Heute Sonderöffnungszeiten",closes_at:"Schließt um {t}",opens_at:"Öffnet um {t}",closed_opens:"Geschlossen, öffnet um {t}",closed:"Geschlossen",temp_closed:"Vorübergehend geschlossen",perm_closed:"Dauerhaft geschlossen",hours_not_listed:"Keine Öffnungszeiten bei Google",day_closed:"geschlossen",day_unknown:"unbekannt",day_hours_unknown:"Zeiten unbekannt",special_hours:"Sonderöffnungszeiten",navigate:"Navigieren",reserve:"Reservieren",call:"Anrufen",maps:"Karte",remove_fav:"Aus Favoriten entfernen",minutes:"{n} Min.",hours_minutes:"{h} Std. {m}",trip_drive:"{d} Fahrt",trip_two_wheeler:"{d} mit dem Roller",trip_walk:"{d} zu Fuß",traffic_delay:"+{n} Min. Verkehr",no_delay:"keine Verzögerung",next_dine_out:"Nächstes Essen",pill_closed:"An dem Tag geschlossen",pill_closes_early:"Schließt um {t}, {n} Min. nach eurer Ankunft",pill_special:"An dem Tag Sonderöffnungszeiten",pill_open:"Zu der Zeit geöffnet",until_leave:"bis zur Abfahrt",leave:"losfahren",table_time:"Tischzeit",leave_by:"los um {t}",now:"jetzt",open_instead:"Stattdessen offen",search_placeholder:"Restaurant oder Küche suchen",clear_search:"Suche löschen",radius_hint:"Suchradius {km} km, tippen zum Ändern",open_now:"Jetzt geöffnet",closed_now:"Jetzt geschlossen",hours_unknown:"Zeiten unbekannt",searching:"Suche in der Nähe…",already_fav:"Schon ein Favorit",add_fav:"{name} zu Favoriten hinzufügen",nothing_found:"In diesem Umkreis nichts gefunden. Versuche einen größeren Radius oder ein anderes Wort.",ed_title:"Titel",ed_layout:"Layout",ed_layout_full:"Voll",ed_layout_compact:"Kompakt (Wandpanel)",ed_start_tab:"Start-Tab",ed_tab_nearby:"In der Nähe",ed_tab_all:"Alle Favoriten",ed_show_search:"Suche anzeigen",ed_show_budget:"API-Budget anzeigen",ed_language:"Sprache",ed_language_auto:"Wie Home Assistant",ed_frame:"Rahmen",ed_frame_default:"Wie das Theme",ed_frame_gold:"Gold-Leuchten",c_italian:"Italienisch",c_pizza:"Pizza",c_thai:"Thailändisch",c_japanese:"Japanisch",c_sushi:"Sushi",c_chinese:"Chinesisch",c_indian:"Indisch",c_mexican:"Mexikanisch",c_spanish:"Spanisch",c_french:"Französisch",c_korean:"Koreanisch",c_vietnamese:"Vietnamesisch",c_seafood:"Meeresfrüchte",c_steak:"Steak",c_burger:"Burger",c_vegetarian:"Vegetarisch",c_cafe:"Café",c_bakery:"Bäckerei",c_bar:"Bar",c_restaurant:"Restaurant"},es:{home:"Casa",origin_home:"Distancias desde {home}",origin_gps:"Distancias desde tu ubicación (hace {min} min)",origin_none:"Distancias desde casa (sin ubicación en directo)",tab_nearby:"Cerca ({km} km)",tab_all:"Todos los favoritos ({n})",empty_near_title:"No hay favoritos cerca de ti.",empty_near_body:"Cambia a Todos los favoritos o busca un sitio por aquí.",empty_open_title:"Ahora no hay nada abierto cerca.",empty_open_body:"Tus favoritos cercanos están todos cerrados en este momento.",empty_start_title:"Empieza tu lista.",empty_start_body:"Busca arriba un restaurante o un tipo de cocina y toca el corazón para guardarlo aquí.",budget:"Presupuesto API {pct} %",budget_hint:"Llamadas a la API de Google Maps este mes, SKU más alto",err_budget:"Se alcanzó el presupuesto mensual de búsqueda. La búsqueda queda en pausa hasta el próximo mes o hasta que subas el límite en los ajustes de la integración.",err_google:"Google no respondió. Revisa la clave de API en los ajustes de la integración e inténtalo de nuevo.",err_add:"No se pudo añadir {name}. Inténtalo de nuevo.",confirm_remove:"¿Quitar {name} de tus favoritos?",hours_not_loaded:"Horario aún no cargado",open_until:"Abierto hasta las {t}",open_24:"Abierto 24 horas",special_until:"Horario especial, abierto hasta las {t}",special_today:"Horario especial hoy",closes_at:"Cierra a las {t}",opens_at:"Abre a las {t}",closed_opens:"Cerrado, abre a las {t}",closed:"Cerrado",temp_closed:"Cerrado temporalmente",perm_closed:"Cerrado definitivamente",hours_not_listed:"Sin horario en Google",day_closed:"cerrado",day_unknown:"desconocido",day_hours_unknown:"horario desconocido",special_hours:"horario especial",navigate:"Ir",reserve:"Reservar",call:"Llamar",maps:"Mapa",remove_fav:"Quitar de favoritos",minutes:"{n} min",hours_minutes:"{h} h {m}",trip_drive:"{d} en coche",trip_two_wheeler:"{d} en moto",trip_walk:"{d} a pie",traffic_delay:"+{n} min de tráfico",no_delay:"sin retraso",next_dine_out:"Próxima salida a comer",pill_closed:"Cerrado ese día",pill_closes_early:"Cierra a las {t}, {n} min después de llegar",pill_special:"Horario especial ese día",pill_open:"Abierto a esa hora",until_leave:"hasta salir",leave:"salir",table_time:"hora de la mesa",leave_by:"salir a las {t}",now:"ya",open_instead:"Abiertos en su lugar",search_placeholder:"Busca un restaurante o una cocina",clear_search:"Borrar búsqueda",radius_hint:"Radio de búsqueda {km} km, toca para cambiar",open_now:"Abierto ahora",closed_now:"Cerrado ahora",hours_unknown:"Horario desconocido",searching:"Buscando cerca…",already_fav:"Ya es favorito",add_fav:"Añadir {name} a favoritos",nothing_found:"Nada en este radio. Prueba un radio mayor u otra palabra.",ed_title:"Título",ed_layout:"Diseño",ed_layout_full:"Completo",ed_layout_compact:"Compacto (panel de pared)",ed_start_tab:"Pestaña inicial",ed_tab_nearby:"Cerca",ed_tab_all:"Todos los favoritos",ed_show_search:"Mostrar búsqueda",ed_show_budget:"Mostrar presupuesto API",ed_language:"Idioma",ed_language_auto:"Igual que Home Assistant",ed_frame:"Marco",ed_frame_default:"Como el tema",ed_frame_gold:"Brillo dorado",c_italian:"Italiana",c_pizza:"Pizza",c_thai:"Tailandesa",c_japanese:"Japonesa",c_sushi:"Sushi",c_chinese:"China",c_indian:"India",c_mexican:"Mexicana",c_spanish:"Española",c_french:"Francesa",c_korean:"Coreana",c_vietnamese:"Vietnamita",c_seafood:"Marisco",c_steak:"Carne",c_burger:"Hamburguesas",c_vegetarian:"Vegetariana",c_cafe:"Café",c_bakery:"Panadería",c_bar:"Bar",c_restaurant:"Restaurante"},fr:{home:"Maison",origin_home:"Distances depuis {home}",origin_gps:"Distances depuis ta position (il y a {min} min)",origin_none:"Distances depuis la maison (pas de position en direct)",tab_nearby:"À proximité ({km} km)",tab_all:"Tous les favoris ({n})",empty_near_title:"Aucun favori près de toi.",empty_near_body:"Passe à Tous les favoris ou cherche un lieu dans le coin.",empty_open_title:"Rien d'ouvert à proximité en ce moment.",empty_open_body:"Tes favoris à proximité sont tous fermés pour le moment.",empty_start_title:"Commence ta liste.",empty_start_body:"Cherche un restaurant ou une cuisine ci-dessus et touche le cœur pour le garder ici.",budget:"Budget API {pct} %",budget_hint:"Appels à l'API Google Maps ce mois-ci, SKU le plus élevé",err_budget:"Budget de recherche mensuel atteint. La recherche est en pause jusqu'au mois prochain ou jusqu'à ce que tu relèves la limite dans les réglages de l'intégration.",err_google:"Google n'a pas répondu. Vérifie la clé API dans les réglages de l'intégration et réessaie.",err_add:"Impossible d'ajouter {name}. Réessaie.",confirm_remove:"Retirer {name} de tes favoris ?",hours_not_loaded:"Horaires pas encore chargés",open_until:"Ouvert jusqu'à {t}",open_24:"Ouvert 24 h/24",special_until:"Horaires spéciaux, ouvert jusqu'à {t}",special_today:"Horaires spéciaux aujourd'hui",closes_at:"Ferme à {t}",opens_at:"Ouvre à {t}",closed_opens:"Fermé, ouvre à {t}",closed:"Fermé",temp_closed:"Fermé temporairement",perm_closed:"Fermé définitivement",hours_not_listed:"Pas d'horaires sur Google",day_closed:"fermé",day_unknown:"inconnu",day_hours_unknown:"horaires inconnus",special_hours:"horaires spéciaux",navigate:"Itinéraire",reserve:"Réserver",call:"Appeler",maps:"Carte",remove_fav:"Retirer des favoris",minutes:"{n} min",hours_minutes:"{h} h {m}",trip_drive:"{d} en voiture",trip_two_wheeler:"{d} en scooter",trip_walk:"{d} à pied",traffic_delay:"+{n} min de trafic",no_delay:"pas de retard",next_dine_out:"Prochain repas dehors",pill_closed:"Fermé ce jour-là",pill_closes_early:"Ferme à {t}, {n} min après votre arrivée",pill_special:"Horaires spéciaux ce jour-là",pill_open:"Ouvert à cette heure",until_leave:"avant le départ",leave:"partir",table_time:"heure de la table",leave_by:"départ à {t}",now:"maintenant",open_instead:"Ouverts à la place",search_placeholder:"Chercher un restaurant ou une cuisine",clear_search:"Effacer la recherche",radius_hint:"Rayon de recherche {km} km, touche pour changer",open_now:"Ouvert maintenant",closed_now:"Fermé maintenant",hours_unknown:"Horaires inconnus",searching:"Recherche à proximité…",already_fav:"Déjà en favori",add_fav:"Ajouter {name} aux favoris",nothing_found:"Rien trouvé dans ce rayon. Essaie un rayon plus grand ou un autre mot.",ed_title:"Titre",ed_layout:"Mise en page",ed_layout_full:"Complète",ed_layout_compact:"Compacte (panneau mural)",ed_start_tab:"Onglet de départ",ed_tab_nearby:"À proximité",ed_tab_all:"Tous les favoris",ed_show_search:"Afficher la recherche",ed_show_budget:"Afficher le budget API",ed_language:"Langue",ed_language_auto:"Comme Home Assistant",ed_frame:"Cadre",ed_frame_default:"Comme le thème",ed_frame_gold:"Lueur dorée",c_italian:"Italien",c_pizza:"Pizza",c_thai:"Thaï",c_japanese:"Japonais",c_sushi:"Sushi",c_chinese:"Chinois",c_indian:"Indien",c_mexican:"Mexicain",c_spanish:"Espagnol",c_french:"Français",c_korean:"Coréen",c_vietnamese:"Vietnamien",c_seafood:"Fruits de mer",c_steak:"Grillades",c_burger:"Burger",c_vegetarian:"Végétarien",c_cafe:"Café",c_bakery:"Boulangerie",c_bar:"Bar",c_restaurant:"Restaurant"},zh:{home:"家",origin_home:"距离从{home}计算",origin_gps:"距离从你的位置计算（{min} 分钟前）",origin_none:"距离从家计算（无实时位置）",tab_nearby:"附近 ({km} 公里)",tab_all:"全部收藏 ({n})",empty_near_title:"附近没有收藏的餐厅。",empty_near_body:"切换到“全部收藏”，或在附近搜索一家店。",empty_open_title:"附近目前没有营业的餐厅。",empty_open_body:"你附近的收藏餐厅现在都已打烊。",empty_start_title:"开始你的清单。",empty_start_body:"在上方搜索餐厅或菜系，点亮爱心即可保存到这里。",budget:"API 预算 {pct} %",budget_hint:"本月 Google Maps API 调用量，最高 SKU",err_budget:"已达到每月搜索预算。搜索将暂停到下个月，或直到你在集成设置中提高上限。",err_google:"Google 没有响应。请在集成设置中检查 API 密钥后重试。",err_add:"无法添加{name}。请重试。",confirm_remove:"要从收藏中移除{name}吗？",hours_not_loaded:"营业时间尚未加载",open_until:"营业至 {t}",open_24:"24 小时营业",special_until:"特殊营业时间，营业至 {t}",special_today:"今日特殊营业时间",closes_at:"{t} 打烊",opens_at:"{t} 开门",closed_opens:"已打烊，{t} 开门",closed:"已打烊",temp_closed:"暂停营业",perm_closed:"永久停业",hours_not_listed:"Google 上没有营业时间",day_closed:"休息",day_unknown:"未知",day_hours_unknown:"时间未知",special_hours:"特殊营业时间",navigate:"导航",reserve:"预订",call:"致电",maps:"地图",remove_fav:"从收藏中移除",minutes:"{n} 分钟",hours_minutes:"{h} 小时 {m}",trip_drive:"驾车 {d}",trip_two_wheeler:"骑行 {d}",trip_walk:"步行 {d}",traffic_delay:"拥堵 +{n} 分钟",no_delay:"无延误",next_dine_out:"下次外出用餐",pill_closed:"当天不营业",pill_closes_early:"{t} 打烊，到达后 {n} 分钟",pill_special:"当天特殊营业时间",pill_open:"届时营业",until_leave:"距出发",leave:"出发",table_time:"用餐时间",leave_by:"{t} 出发",now:"现在",open_instead:"改去营业中的",search_placeholder:"搜索餐厅或菜系",clear_search:"清除搜索",radius_hint:"搜索半径 {km} 公里，点按更改",open_now:"营业中",closed_now:"已打烊",hours_unknown:"时间未知",searching:"正在附近搜索…",already_fav:"已收藏",add_fav:"将{name}加入收藏",nothing_found:"此范围内没有结果。试试更大的半径或换个词。",ed_title:"标题",ed_layout:"布局",ed_layout_full:"完整",ed_layout_compact:"紧凑（墙面面板）",ed_start_tab:"起始标签",ed_tab_nearby:"附近",ed_tab_all:"全部收藏",ed_show_search:"显示搜索",ed_show_budget:"显示 API 预算",ed_language:"语言",ed_language_auto:"与 Home Assistant 相同",ed_frame:"边框",ed_frame_default:"跟随主题",ed_frame_gold:"金色光晕",c_italian:"意大利菜",c_pizza:"披萨",c_thai:"泰国菜",c_japanese:"日本料理",c_sushi:"寿司",c_chinese:"中餐",c_indian:"印度菜",c_mexican:"墨西哥菜",c_spanish:"西班牙菜",c_french:"法国菜",c_korean:"韩国料理",c_vietnamese:"越南菜",c_seafood:"海鲜",c_steak:"牛排",c_burger:"汉堡",c_vegetarian:"素食",c_cafe:"咖啡馆",c_bakery:"面包店",c_bar:"酒吧",c_restaurant:"餐厅"},th:{home:"บ้าน",origin_home:"ระยะทางจาก{home}",origin_gps:"ระยะทางจากตำแหน่งของคุณ ({min} นาทีที่แล้ว)",origin_none:"ระยะทางจากบ้าน (ไม่มีตำแหน่งสด)",tab_nearby:"ใกล้เคียง ({km} กม.)",tab_all:"ร้านโปรดทั้งหมด ({n})",empty_near_title:"ไม่มีร้านโปรดอยู่ใกล้คุณ",empty_near_body:"สลับไปที่ร้านโปรดทั้งหมด หรือค้นหาร้านแถวนี้",empty_open_title:"ตอนนี้ไม่มีร้านใกล้ ๆ ที่เปิดอยู่",empty_open_body:"ร้านโปรดใกล้คุณปิดอยู่ทั้งหมดในขณะนี้",empty_start_title:"เริ่มสร้างรายการของคุณ",empty_start_body:"ค้นหาร้านอาหารหรือประเภทอาหารด้านบน แล้วแตะรูปหัวใจเพื่อเก็บไว้ที่นี่",budget:"งบ API {pct} %",budget_hint:"จำนวนการเรียก Google Maps API เดือนนี้ (SKU สูงสุด)",err_budget:"ใช้งบค้นหารายเดือนครบแล้ว การค้นหาจะหยุดชั่วคราวจนถึงเดือนหน้า หรือจนกว่าคุณจะเพิ่มขีดจำกัดในการตั้งค่าการเชื่อมต่อ",err_google:"Google ไม่ตอบกลับ ตรวจสอบคีย์ API ในการตั้งค่าการเชื่อมต่อแล้วลองอีกครั้ง",err_add:"เพิ่ม {name} ไม่สำเร็จ ลองอีกครั้ง",confirm_remove:"นำ {name} ออกจากร้านโปรดหรือไม่?",hours_not_loaded:"ยังไม่ได้โหลดเวลาทำการ",open_until:"เปิดถึง {t}",open_24:"เปิด 24 ชั่วโมง",special_until:"เวลาพิเศษ เปิดถึง {t}",special_today:"วันนี้เปิดเวลาพิเศษ",closes_at:"ปิด {t}",opens_at:"เปิด {t}",closed_opens:"ปิดอยู่ เปิด {t}",closed:"ปิด",temp_closed:"ปิดชั่วคราว",perm_closed:"ปิดถาวร",hours_not_listed:"ไม่มีเวลาทำการใน Google",day_closed:"ปิด",day_unknown:"ไม่ทราบ",day_hours_unknown:"ไม่ทราบเวลา",special_hours:"เวลาพิเศษ",navigate:"นำทาง",reserve:"จอง",call:"โทร",maps:"แผนที่",remove_fav:"นำออกจากร้านโปรด",minutes:"{n} นาที",hours_minutes:"{h} ชม. {m}",trip_drive:"ขับรถ {d}",trip_two_wheeler:"ขี่มอเตอร์ไซค์ {d}",trip_walk:"เดิน {d}",traffic_delay:"รถติด +{n} นาที",no_delay:"ไม่ล่าช้า",next_dine_out:"มื้อนอกบ้านครั้งถัดไป",pill_closed:"วันนั้นปิด",pill_closes_early:"ปิด {t} หลังไปถึง {n} นาที",pill_special:"วันนั้นเปิดเวลาพิเศษ",pill_open:"เปิดในเวลานั้น",until_leave:"ก่อนออกเดินทาง",leave:"ออกเดินทาง",table_time:"เวลานัด",leave_by:"ออกเดินทาง {t}",now:"ตอนนี้",open_instead:"ร้านที่เปิดแทน",search_placeholder:"ค้นหาร้านอาหารหรือประเภทอาหาร",clear_search:"ล้างการค้นหา",radius_hint:"รัศมีค้นหา {km} กม. แตะเพื่อเปลี่ยน",open_now:"เปิดอยู่",closed_now:"ปิดอยู่",hours_unknown:"ไม่ทราบเวลา",searching:"กำลังค้นหาใกล้ๆ…",already_fav:"เป็นร้านโปรดแล้ว",add_fav:"เพิ่ม {name} เป็นร้านโปรด",nothing_found:"ไม่พบร้านในรัศมีนี้ ลองเพิ่มรัศมีหรือใช้คำอื่น",ed_title:"ชื่อ",ed_layout:"รูปแบบ",ed_layout_full:"เต็ม",ed_layout_compact:"กะทัดรัด (แผงติดผนัง)",ed_start_tab:"แท็บเริ่มต้น",ed_tab_nearby:"ใกล้เคียง",ed_tab_all:"ร้านโปรดทั้งหมด",ed_show_search:"แสดงช่องค้นหา",ed_show_budget:"แสดงงบ API",ed_language:"ภาษา",ed_language_auto:"ตาม Home Assistant",ed_frame:"กรอบ",ed_frame_default:"ตามธีม",ed_frame_gold:"เรืองแสงสีทอง",c_italian:"อิตาเลียน",c_pizza:"พิซซ่า",c_thai:"ไทย",c_japanese:"ญี่ปุ่น",c_sushi:"ซูชิ",c_chinese:"จีน",c_indian:"อินเดีย",c_mexican:"เม็กซิกัน",c_spanish:"สเปน",c_french:"ฝรั่งเศส",c_korean:"เกาหลี",c_vietnamese:"เวียดนาม",c_seafood:"ซีฟู้ด",c_steak:"สเต๊ก",c_burger:"เบอร์เกอร์",c_vegetarian:"มังสวิรัติ",c_cafe:"คาเฟ่",c_bakery:"เบเกอรี่",c_bar:"บาร์",c_restaurant:"ร้านอาหาร"}},ke=Object.keys(xe),Ae={en:"English",de:"Deutsch",es:"Español",fr:"Français",zh:"中文",th:"ไทย"};function Me(e){if(!e)return null;const t=e.toLowerCase().split(/[-_]/)[0];return ke.includes(t)?t:null}function Se(e,t){const a=e?.language;return a&&"auto"!==a?Me(a)??"en":Me(t?.locale?.language)??Me(t?.language)??"en"}function Ce(e,t,a={}){return(xe[e]?.[t]??xe.en[t]??t).replace(/\{(\w+)\}/g,(e,t)=>t in a?String(a[t]):e)}const Ee={en:"en-GB",de:"de-DE",es:"es-ES",fr:"fr-FR",zh:"zh-CN",th:"th-TH"};function ze(e,t,a="short"){const s=new Date(`${e}T12:00:00Z`);return Number.isNaN(s.getTime())?"":new Intl.DateTimeFormat(Ee[t],{weekday:a,timeZone:"UTC"}).format(s)}function Pe(e,t,a){const s=`c_${e}`;return s in xe.en?Ce(t,s):a}function Te(e,t){const a=Math.max(1,Math.round(e/60));return a<60?Ce(t,"minutes",{n:a}):Ce(t,"hours_minutes",{h:Math.floor(a/60),m:String(a%60).padStart(2,"0")})}const Ne=e=>F`<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`,Ie={restaurant:Ne(F`<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1.5-3 4-3 7h3"/>`),italian:Ne(F`<path d="M3 12h18a9 6 0 0 1-18 0Z"/><path d="M8 12c0-3 2-4 4-4s4 1 4 4M12 8V4M9 5l3 3 3-3"/>`),pizza:Ne(F`<path d="M12 21 3.5 6.5a12 12 0 0 1 17 0Z"/><circle cx="10" cy="10" r="1.2"/><circle cx="14" cy="13" r="1.2"/><circle cx="12" cy="16.5" r="1"/>`),thai:Ne(F`<path d="M3 11h18a9 7 0 0 1-18 0Z"/><path d="M7 11c1-2 2-2 3 0s2 2 3 0 2-2 3 0M14 3l6 6M17 2l5 5"/>`),chinese:Ne(F`<path d="M3 11h18a9 7 0 0 1-18 0Z"/><path d="M8 11V8h8v3M12 8V5"/>`),japanese:Ne(F`<rect x="4" y="9" width="16" height="7" rx="3.5"/><circle cx="8" cy="12.5" r="1.4"/><circle cx="12" cy="12.5" r="1.4"/><circle cx="16" cy="12.5" r="1.4"/><path d="M6 19h12"/>`),sushi:Ne(F`<ellipse cx="12" cy="9" rx="7" ry="3"/><path d="M5 9v6c0 1.7 3.1 3 7 3s7-1.3 7-3V9"/><ellipse cx="12" cy="9" rx="3" ry="1.2"/>`),indian:Ne(F`<path d="M4 13h16l-2 5H6Z"/><path d="M9 10c0-2 1.5-2 1.5-4M13.5 10c0-2 1.5-2 1.5-4"/>`),mexican:Ne(F`<path d="M3 17a9 9 0 0 1 18 0Z"/><path d="M7 14c1-1 2 0 3-1s2 0 3-1 2 0 3-1"/>`),spanish:Ne(F`<ellipse cx="12" cy="14" rx="9" ry="5"/><path d="M3 14h18M8 12l1.5 1M14 11l2 1.5M11 15.5l1 .8"/>`),french:Ne(F`<path d="M4 15c2-6 14-6 16 0-3 3-13 3-16 0Z"/><path d="M8 13c1-2 7-2 8 0"/>`),korean:Ne(F`<path d="M4 10h16l-1.5 8h-13Z"/><path d="M8 7c2-2 6-2 8 0M12 10v8"/>`),vietnamese:Ne(F`<path d="M3 12h18a9 7 0 0 1-18 0Z"/><path d="M8 12c0-2 1-3 2-3M16 12c0-2-1-3-2-3M12 5v3"/>`),seafood:Ne(F`<path d="M3 12c3-5 10-6 15 0-5 6-12 5-15 0Z"/><path d="m18 12 3-3v6Z"/><circle cx="8" cy="11" r=".8"/>`),steak:Ne(F`<path d="M5 9c2-5 12-5 14 1 1 4-2 9-8 8-5-1-7-5-6-9Z"/><circle cx="14" cy="10" r="2"/>`),burger:Ne(F`<path d="M4 10a8 5 0 0 1 16 0Z"/><path d="M3.5 13h17M4 16h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/>`),vegetarian:Ne(F`<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14Z"/><path d="M5 19 13 11"/>`),cafe:Ne(F`<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3c0 2 1 2 1 4M12 3c0 2 1 2 1 4"/>`),bakery:Ne(F`<path d="M4 15c0-5 3-9 8-9s8 4 8 9c-2 2-14 2-16 0Z"/><path d="M9 8.5 10 15M15 8.5 14 15"/>`),bar:Ne(F`<path d="M5 4h14l-7 8Z"/><path d="M12 12v8M8 20h8M15 7l3-4"/>`)};function He(e){return Ie[e??""]??Ie.restaurant}const Re={heart:e=>Ne(F`<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill=${e?"currentColor":"none"}/>`),car:Ne(F`<path d="M4 15v-3l2-5h12l2 5v3M4 15h16v3h-3v-2H7v2H4Z"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>`),pin:Ne(F`<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11Z"/><circle cx="12" cy="10" r="2"/>`),nav:Ne(F`<path d="m3 11 18-8-8 18-2-8Z"/>`),phone:Ne(F`<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>`),calendar:Ne(F`<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>`),search:Ne(F`<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>`),star:Ne(F`<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" fill="currentColor" stroke="none"/>`),map:Ne(F`<path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2Z"/><path d="M9 4v14M15 6v14"/>`),close:Ne(F`<path d="M6 6l12 12M18 6 6 18"/>`)},Oe=n`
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
`;class De extends le{constructor(){super(...arguments),this.route=null,this.lang="en",this.mode="drive"}render(){const e=this.route;if(!e)return q``;const t=Math.max(e.duration_s,1),a=Math.min(e.static_duration_s,t)/t*100;return q`<div style="--c:${function(e){switch(e){case"green":return"var(--dop-green)";case"yellow":return"var(--dop-amber)";case"red":return"var(--dop-red)";default:return"var(--dop-muted)"}}(e.traffic_level)}">
      <div class="row"><span>${Ce(this.lang,"walk"===this.mode?"trip_walk":"two_wheeler"===this.mode?"trip_two_wheeler":"trip_drive",{d:Te(e.duration_s,this.lang)})}</span><span>${e.delay_s>=60?Ce(this.lang,"traffic_delay",{n:Math.round(e.delay_s/60)}):Ce(this.lang,"no_delay")}</span></div>
      <div class="track"><span class="base" style="width:${a}%"></span><span class="delay" style="width:${100-a}%"></span></div>
    </div>`}}De.properties={route:{attribute:!1},lang:{attribute:!1},mode:{attribute:!1}},De.styles=n`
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
  `,customElements.get("dop-traffic-bar")||customElements.define("dop-traffic-bar",De);const Ue=864e5;class je extends le{constructor(){super(...arguments),this.event=null,this.fav=null,this.photo=null,this.lang="en",this.travelMode="drive",this._now=Date.now()}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._now=Date.now(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}_focus(e){this.dispatchEvent(new CustomEvent("focus-place",{detail:e,bubbles:!0,composed:!0}))}_shown(){const e=ye(this.event);if(!e)return!1;return!(new Date(e.start).getTime()-this._now>Ue||new Date(e.end).getTime()<this._now)}willUpdate(){this.toggleAttribute("hidden",!this._shown())}render(){const e=ye(this.event);if(!e)return G;const t=ue(this.photo),a=new Date(e.start).getTime();if(a-this._now>Ue||new Date(e.end).getTime()<this._now)return G;const s=this.timeZone,r=this.lang,n=e.leave_by?new Date(e.leave_by):null,i=n?Math.max(0,Math.min(1,(n.getTime()-this._now)/108e5)):0,o=2*Math.PI*46;let l;switch(e.status){case"closed":l={c:"var(--dop-red)",text:`⛔ ${Ce(r,"pill_closed")}`};break;case"closes_early":{const t=e.closes_at?Math.round((new Date(e.closes_at).getTime()-a)/6e4):0;l={c:"var(--dop-amber)",text:`⚠ ${Ce(r,"pill_closes_early",{t:pe(e.closes_at,s),n:t})}`};break}case"special_hours":l={c:"var(--dop-amber)",text:`⚠ ${Ce(r,"pill_special")}`};break;case"unknown":l={c:"var(--dop-muted)",text:Ce(r,"hours_not_listed")};break;default:l={c:"var(--dop-green)",text:`✅ ${Ce(r,"pill_open")}`}}const d=this.fav?be(this.fav).links:null;return q`<section class="banner" aria-label=${Ce(r,"next_dine_out")}>
      ${t?q`<div class="bg" style="background-image:url('${t}')"></div>`:G}
      <div class="count">
        <svg viewBox="0 0 104 104" width="104" height="104"><circle class="bg-c" cx="52" cy="52" r=${46}></circle><circle class="fg-c" cx="52" cy="52" r=${46} stroke-dasharray=${o} stroke-dashoffset=${o*(1-i)}></circle></svg>
        <div>
          <div class="big">${n?n.getTime()>this._now?function(e,t=new Date){const a=e.getTime()-t.getTime();if(a<=0)return"now";const s=Math.floor(a/6e4);return`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`}(n,new Date(this._now)):Ce(r,"now"):pe(e.start,s)}</div>
          <div class="small">${n?n.getTime()>this._now?Ce(r,"until_leave"):Ce(r,"leave"):Ce(r,"table_time")}</div>
        </div>
      </div>
      <div class="info">
        <h2>${we((c=function(e,t){const a=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hour12:!1,timeZone:t}).format(new Date(e));return Number.parseInt(a,10)%24}(e.start,s),c<11?"breakfast-coffee":c<16?"lunch-sun":"dinner-evening"),30,"bi head")}${e.name}</h2>
        <div class="when">${e.summary}, ${new Intl.DateTimeFormat(function(e){return Ee[e]}(r),{weekday:"short",hour:"2-digit",minute:"2-digit",hour12:!1,timeZone:s}).format(new Date(e.start))}${n?`, ${Ce(r,"leave_by",{t:pe(e.leave_by,s)})}`:""}</div>
        <div class="pill" style="--c:${l.c}">${l.text}</div>
        ${e.route?q`<dop-traffic-bar .route=${e.route} .lang=${r} .mode=${this.travelMode}></dop-traffic-bar>`:G}
        <div class="actions">
          ${e.nav?q`<a class="btn primary" href=${e.nav} target="_blank" rel="noopener noreferrer">${Re.nav} ${Ce(r,"navigate")}</a>`:G}
          ${d&&d.reserve?q`<a class="btn" href=${d.reserve} target="_blank" rel="noopener noreferrer">${"call"===d.reserve_kind?Re.phone:Re.calendar}
                ${Ce(r,"call"===d.reserve_kind?"call":"maps"===d.reserve_kind?"maps":"reserve")}</a>`:G}
        </div>
      </div>
      ${e.alternatives.length?q`<div class="alts"><span>${Ce(r,"open_instead")}</span>${e.alternatives.map(e=>q`<button class="alt" @click=${()=>this._focus(e.place_id)}>${e.name}</button>`)}</div>`:G}
    </section>`;var c}}je.properties={event:{attribute:!1},fav:{attribute:!1},photo:{attribute:!1},timeZone:{attribute:!1},lang:{attribute:!1},travelMode:{attribute:!1},_now:{state:!0}},je.styles=[Oe,n`
      :host([hidden]) {
        display: none;
      }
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
    `],customElements.get("dop-event-banner")||customElements.define("dop-event-banner",je);class Ze extends le{constructor(){super(...arguments),this.hours=null,this.icon="restaurant",this.size=52,this.label=""}render(){const e=this.hours?.status??"unknown",t=2*Math.PI*22,a="opens_soon"===e?.08:(s=this.hours)&&(s.is_open||["open","closing_soon","special_hours_today"].includes(s.status))?s.fraction_remaining??1:0;var s;return q`<div class="ring s-${e}" style="width:${this.size}px;height:${this.size}px" role="img" aria-label=${this.label||e.replace(/_/g," ")}>
      ${F`<svg class="track" viewBox="0 0 50 50" width="100%" height="100%"><circle class="bg" cx="25" cy="25" r=${22}></circle><circle class="fg" cx="25" cy="25" r=${22} stroke-dasharray=${t} stroke-dashoffset=${t*(1-a)}></circle></svg>`}
      <span class="glyph">${He(this.icon)}</span>
    </div>`}}function Be(e){if(!e)return null;const[t,a]=e.split(":").map(Number);return 60*t+a}Ze.properties={hours:{attribute:!1},icon:{},size:{type:Number},label:{attribute:!1}},Ze.styles=n`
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
  `,customElements.get("dop-open-ring")||customElements.define("dop-open-ring",Ze);class qe extends le{constructor(){super(...arguments),this.days=[],this.lang="en"}render(){return q`<div class="band">
      ${this.days.map(e=>{const t=Be(e.open);let a=Be(e.close);null!==t&&null!==a&&a<=t&&(a=1440);const s=null!==t?t/1440*100:0,r=null!==t&&null!==a?(a-t)/1440*100:0,n=e.known&&null===t,i=ze(e.date,this.lang)||e.weekday,o="th"===this.lang?ze(e.date,"th","narrow")||i:"zh"===this.lang?i:i.slice(0,2),l=n?`${i}: ${Ce(this.lang,"day_closed")}`:e.known?`${i}: ${e.open} – ${e.close}`:`${i}: ${Ce(this.lang,"day_hours_unknown")}`;return q`<div class="day ${e.today?"today":""} ${e.special?"special":""} ${n?"closed":""}" title=${l}>
          <div class="bar">${r?q`<span class="fill" style="left:${s}%;width:${r}%"></span>`:""}</div>
          <span>${o}${e.special?q`<span class="star" aria-label=${Ce(this.lang,"special_hours")}>*</span>`:""}</span>
        </div>`})}
    </div>`}}qe.properties={days:{attribute:!1},lang:{attribute:!1}},qe.styles=n`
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
  `,customElements.get("dop-week-band")||customElements.define("dop-week-band",qe);const Fe=["open","special_hours_today","closing_soon"],Le=["closed","opens_soon","temporarily_closed","permanently_closed"],Ge={own:"reserve",website:"reserve",call:"call",maps:"maps"};class Ve extends le{constructor(){super(...arguments),this.expanded=!1,this.navApp="google",this.photo=null,this.lang="en",this.travelMode="drive"}_toggle(){this.dispatchEvent(new CustomEvent("toggle",{detail:this.fav.place_id,bubbles:!0,composed:!0}))}_remove(){this.dispatchEvent(new CustomEvent("remove-favourite",{detail:this.fav.place_id,bubbles:!0,composed:!0}))}_nav(){const e=be(this.fav).links;if(!e.nav_google)return G;const t=q`<a class="btn primary nav" href=${e.nav_google} target="_blank" rel="noopener noreferrer">${Re.nav} ${Ce(this.lang,"navigate")}</a>`,a=e.nav_waze?q`<a class="btn waze" href=${e.nav_waze} target="_blank" rel="noopener noreferrer">${Re.nav} Waze</a>`:G;return"waze"===this.navApp&&e.nav_waze?q`<a class="btn primary nav" href=${e.nav_waze} target="_blank" rel="noopener noreferrer">${Re.nav} ${Ce(this.lang,"navigate")}</a>`:"both"===this.navApp?q`${t}${a}`:t}render(){const e=be(this.fav),t=ue(this.photo)||e.photo,a=e.hours?.status??"unknown",s=e.route,r=s?`var(--dop-${"yellow"===s.traffic_level?"amber":s.traffic_level})`:"var(--dop-muted)",n=["closed","temporarily_closed","permanently_closed"].includes(a),i=e.links,o=this.lang,l=function(e,t,a="en"){const s=e.hours;if(!s)return Ce(a,"hours_not_loaded");switch(s.status){case"open":return s.closes_at?Ce(a,"open_until",{t:pe(s.closes_at,t)}):Ce(a,"open_24");case"special_hours_today":return s.closes_at?Ce(a,"special_until",{t:pe(s.closes_at,t)}):Ce(a,"special_today");case"closing_soon":return Ce(a,"closes_at",{t:pe(s.closes_at,t)});case"opens_soon":return Ce(a,"opens_at",{t:pe(s.opens_at,t)});case"closed":return s.opens_at?Ce(a,"closed_opens",{t:pe(s.opens_at,t)}):Ce(a,"closed");case"temporarily_closed":return Ce(a,"temp_closed");case"permanently_closed":return Ce(a,"perm_closed");default:return Ce(a,"hours_not_listed")}}(e,this.timeZone,o),d=Fe.includes(a)?"open-now":Le.includes(a)?"closed-later":null,c=d?q`<span class="ico">${we(d,16)}</span>`:G,p="walk"===this.travelMode?we("walking-distance",18):we("drive-parking",18),h="call"===i.reserve_kind?Re.phone:"maps"===i.reserve_kind?we("restaurant-pin",18):we("reservation-booked",18);return q`<article class=${n?"closedish":""} style="--c:${r}">
      ${t?q`<div class="photo" style="background-image:url('${t}')"></div>`:G}
      <button class="head" @click=${this._toggle} aria-expanded=${this.expanded?"true":"false"}>
        <dop-open-ring .hours=${e.hours} .icon=${e.cuisine} .label=${l}></dop-open-ring>
        <div class="text">
          <h3>${e.name}</h3>
          <div class="sub">${["restaurant"===e.cuisine?"":Pe(e.cuisine,o,e.cuisine.charAt(0).toUpperCase()+e.cuisine.slice(1).replace(/_/g," ")),ce(e.distance_km)].filter(Boolean).join(", ")}</div>
          <div class="status s-${a}">${c}<span class="st-text">${l}</span></div>
          <div class="meta">
            ${null!==e.rating?q`<span class="rating">${Re.star}${e.rating.toFixed(1)}</span>`:G}
            ${s?q`<span class="drive">${p}<span class="dot"></span>${Te(s.duration_s,o)}
                  ${s.delay_s>=60?q`<span class="delay">+${Math.round(s.delay_s/60)}</span>`:G}</span>`:G}
          </div>
        </div>
      </button>
      <dop-week-band .days=${e.week} .lang=${o}></dop-week-band>
      ${this.expanded?q`<div class="more">
            ${e.note?q`<div class="note">${e.note}</div>`:G}
            ${s?q`<dop-traffic-bar .route=${s} .lang=${o} .mode=${this.travelMode}></dop-traffic-bar>`:G}
            ${e.week.length?q`<div class="hours">
                  ${e.week.map(e=>q`<span class=${e.today?"t":""}>${ze(e.date,o)||e.weekday}${e.special?" *":""}</span><span class=${e.today?"t":""}
                        >${e.known?e.open?`${e.open} – ${e.close}`:Ce(o,"day_closed"):Ce(o,"day_unknown")}</span
                      >`)}
                </div>`:G}
            ${e.address?q`<div class="sub">${e.address}</div>`:G}
            <div class="actions">
              ${this._nav()}
              ${i.reserve?q`<a class="btn reserve" href=${i.reserve} target="_blank" rel="noopener noreferrer">${h} ${Ce(o,Ge[i.reserve_kind])}</a>`:G}
              ${i.call&&"call"!==i.reserve_kind?q`<a class="btn" href=${i.call}>${Re.phone} ${Ce(o,"call")}</a>`:G}
              ${"maps"!==i.reserve_kind&&i.maps?q`<a class="btn" href=${i.maps} target="_blank" rel="noopener noreferrer">${we("restaurant-pin",18)} ${Ce(o,"maps")}</a>`:G}
              <button class="btn unfav" @click=${this._remove} aria-label=${Ce(o,"remove_fav")} title=${Ce(o,"remove_fav")}>${Re.heart(!0)}</button>
            </div>
          </div>`:G}
    </article>`}}Ve.properties={fav:{attribute:!1},expanded:{type:Boolean,reflect:!0},navApp:{attribute:!1},photo:{attribute:!1},timeZone:{attribute:!1},lang:{attribute:!1},travelMode:{attribute:!1}},Ve.styles=[Oe,n`
      :host {
        display: block;
      }
      article {
        display: flex;
        flex-direction: column;
        height: 100%;
        box-sizing: border-box;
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
        grid-template-columns: auto minmax(0, 1fr);
        gap: 14px;
        align-items: start;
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
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .sub {
        margin-top: 3px;
        font-size: 0.82rem;
        color: var(--dop-muted);
      }
      .status {
        margin-top: 5px;
        font-size: 0.86rem;
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .st-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      /* Light chip behind the status illustration: the dark "closed" sign disappears on a dark card otherwise. */
      .ico {
        flex: 0 0 20px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: rgba(255, 255, 255, 0.16);
      }
      .ico img {
        width: 16px;
        height: 16px;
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
      .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 14px;
        margin-top: 6px;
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
        margin-top: auto;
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
    `],customElements.get("dop-fav-tile")||customElements.define("dop-fav-tile",Ve);const Ke=["italian","thai","japanese","seafood","steak","mexican","indian","cafe","bar"],We={cafe:"breakfast-coffee",seafood:"seafood-grill",thai:"street-food"};class Je extends le{constructor(){super(...arguments),this.cuisines=[],this.results=null,this.busy=!1,this.error=null,this.lang="en",this._query="",this._openNow=!1,this._radius=5,this._cycleRadius=()=>{const e=[2,5,10,30];this._radius=e[(e.indexOf(this._radius)+1)%e.length]},this._onInput=e=>{this._query=e.target.value},this._key=e=>{"Enter"===e.key&&(e.preventDefault(),this._emit())}}_emit(e=this._query){const t=e.trim();t&&this.dispatchEvent(new CustomEvent("search",{detail:{query:t,openNow:this._openNow,radius:this._radius},bubbles:!0,composed:!0}))}_chip(e){this._query=Pe(e.tag,this.lang,e.label),this._emit(e.label)}_clear(){this._query="",this.dispatchEvent(new CustomEvent("clear-search",{bubbles:!0,composed:!0}))}_add(e){this.dispatchEvent(new CustomEvent("add-favourite",{detail:e,bubbles:!0,composed:!0}))}render(){const e=this.lang,t=Ke.map(e=>this.cuisines.find(t=>t.tag===e)).filter(Boolean);return q`<div class="box" role="search">
        ${Re.search}
        <input .value=${this._query} @input=${this._onInput} @keydown=${this._key} placeholder=${Ce(e,"search_placeholder")} aria-label=${Ce(e,"search_placeholder")} enterkeyhint="search" />
        <button type="button" class="close" ?hidden=${!(this.results||this._query)} @click=${this._clear} aria-label=${Ce(e,"clear_search")}>${Re.close}</button>
      </div>
      <div class="chips">
          <button type="button" class="chip radius" aria-label=${Ce(e,"radius_hint",{km:this._radius})} @click=${this._cycleRadius}>${this._radius} km</button>
          <button type="button" class="chip" aria-pressed=${this._openNow?"true":"false"} @click=${()=>this._openNow=!this._openNow}>${Ce(e,"open_now")}</button>
          <span class="sep" aria-hidden="true"></span>
        ${t.map(t=>{const a=Pe(t.tag,e,t.label),s=We[t.tag]?we(We[t.tag],18):He(t.icon);return q`<button class="chip" aria-pressed=${this._query===a?"true":"false"} @click=${()=>this._chip(t)}>${s}${a}</button>`})}
      </div>
      ${this.busy?q`<div class="results"><div class="msg">${Ce(e,"searching")}</div></div>`:this.error?q`<div class="results"><div class="msg">${this.error}</div></div>`:this.results?q`<div class="results">
                ${this.results.length?this.results.map($e).map(t=>q`<div class="res">
                        <span class="ic">${He(t.cuisine)}</span>
                        <div>
                          <div class="name">${t.name}</div>
                          <div class="meta">
                            ${!0===t.open_now?q`<span class="open">${Ce(e,"open_now")}</span>`:!1===t.open_now?q`<span class="shut">${Ce(e,"closed_now")}</span>`:Ce(e,"hours_unknown")},
                            ${ce(t.distance_km)}${t.address?`, ${t.address}`:""}
                          </div>
                        </div>
                        <span class="meta">${null!==t.rating?`★ ${t.rating.toFixed(1)}`:""}</span>
                        <button class="heart" @click=${()=>this._add(t)} ?disabled=${t.is_favourite} aria-label=${t.is_favourite?Ce(e,"already_fav"):Ce(e,"add_fav",{name:t.name})}>
                          ${Re.heart(t.is_favourite)}
                        </button>
                      </div>`):q`<div class="msg">${Ce(e,"nothing_found")}</div>`}
              </div>`:G}`}}Je.properties={cuisines:{attribute:!1},results:{attribute:!1},busy:{type:Boolean},error:{attribute:!1},lang:{attribute:!1},_query:{state:!0},_openNow:{state:!0},_radius:{state:!0}},Je.styles=[Oe,n`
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
      .chip img {
        width: 18px;
        height: 18px;
        margin: -2px 0;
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
    `],customElements.get("dop-search-bar")||customElements.define("dop-search-bar",Je);const Ye={title:"ed_title",layout:"ed_layout",default_tab:"ed_start_tab",language:"ed_language",frame:"ed_frame",show_search:"ed_show_search",show_budget:"ed_show_budget"};class Qe extends le{constructor(){super(...arguments),this._config={type:"custom:dine-out-planner-card"}}setConfig(e){this._config=e}_changed(e){const t={...e.detail.value};"auto"===t.language&&delete t.language,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){const e=Se(void 0,this.hass);return q`<ha-form
      .hass=${this.hass}
      .data=${{layout:"full",default_tab:"nearby",show_search:!0,show_budget:!0,language:"auto",frame:"default",...this._config}}
      .schema=${function(e){return[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"full",label:Ce(e,"ed_layout_full")},{value:"compact",label:Ce(e,"ed_layout_compact")}]}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"nearby",label:Ce(e,"ed_tab_nearby")},{value:"all",label:Ce(e,"ed_tab_all")}]}}},{name:"frame",selector:{select:{mode:"dropdown",options:[{value:"default",label:Ce(e,"ed_frame_default")},{value:"gold",label:Ce(e,"ed_frame_gold")}]}}},{name:"language",selector:{select:{mode:"dropdown",options:[{value:"auto",label:Ce(e,"ed_language_auto")},...ke.map(e=>({value:e,label:Ae[e]}))]}}},{name:"show_search",selector:{boolean:{}}},{name:"show_budget",selector:{boolean:{}}}]}(e)}
      .computeLabel=${t=>Ye[t.name]?Ce(e,Ye[t.name]):t.name}
      @value-changed=${this._changed}
    ></ha-form>`}}Qe.properties={hass:{attribute:!1},_config:{state:!0}},customElements.get("dine-out-planner-card-editor")||customElements.define("dine-out-planner-card-editor",Qe);const Xe="0.4.1";function et(){try{return"function"==typeof window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}}class tt extends le{constructor(){super(...arguments),this._config={type:"custom:dine-out-planner-card"},this._tab="nearby",this._expanded=null,this._results=null,this._busy=!1,this._error=null,this._photos={},this._requested=new Set,this._reduced=et()}get _lang(){return Se(this._config,this.hass)}static getConfigElement(){return document.createElement("dine-out-planner-card-editor")}static getStubConfig(){return{layout:"full",show_search:!0,show_budget:!0,default_tab:"nearby"}}setConfig(e){this._config={layout:"full",show_search:!0,show_budget:!0,default_tab:"nearby",...e},this._tab=this._config.default_tab??"nearby",this.setAttribute("frame","gold"===this._config.frame?"gold":"default")}getCardSize(){return"compact"===this._config.layout?4:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._reduced=et(),this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(e=>e()).catch(()=>{}),this._unsub=void 0}updated(e){if(e.has("hass")){this._subscribe();const e="below_horizon"===this.hass?.states?.["sun.sun"]?.state;this.classList.toggle("dinner",e)}}_subscribe(){if(this._unsub||!this.hass||!this.isConnected)return;const e=!this._state;var t,a;this._unsub=(t=this.hass,a=e=>{this._state=function(e){return{...e,favourites:(e.favourites??[]).map(be),next_event:ye(e.next_event),radius_km:_e(e.radius_km)??30,travel_mode:"walk"===e.travel_mode||"two_wheeler"===e.travel_mode?e.travel_mode:"drive",budget:{...e.budget,max_pct:Math.max(0,Math.round(_e(e.budget?.max_pct)??0))}}}(e),this._loadPhotos()},t.connection.subscribeMessage(a,{type:`${me}/subscribe`})),this._unsub.then(()=>{e&&this.hass&&function(e,t=!1){return e.connection.sendMessagePromise({type:`${me}/refresh_routes`,force:t})}(this.hass).catch(()=>{})}).catch(()=>{this._unsub=void 0})}_loadPhotos(){if(!this.hass||!this._state)return;for(const e of this._state.favourites)e.photo&&(this._photos={...this._photos,[e.place_id]:e.photo});const e=this._visible().filter(e=>e.has_photo&&!e.photo&&!this._requested.has(e.place_id)).slice(0,12-this._requested.size);for(const t of e)this._requested.add(t.place_id),ge(this.hass,t.place_id).then(e=>this._photos={...this._photos,[t.place_id]:ue(e.url)||null}).catch(()=>{})}_visible(){const e=this._state;if(!e)return[];const t=new Set(e.nearby),a="all"===this._tab?e.favourites:e.favourites.filter(e=>t.has(e.place_id)||!e.known),s=function(e){return[...e].sort((e,t)=>{const a=e.hours?.is_open?0:1,s=t.hours?.is_open?0:1;return a!==s?a-s:(e.distance_km??1e9)-(t.distance_km??1e9)||e.order-t.order})}(a);return"compact"===this._config.layout?s.filter(e=>!1!==e.hours?.is_open):s}async _search(e){if(this.hass){this._busy=!0,this._error=null;try{const t=await function(e,t,a,s){const r={type:`${me}/search`,query:t,open_now:a};return s&&(r.radius_km=s),e.connection.sendMessagePromise(r)}(this.hass,e.detail.query,e.detail.openNow,e.detail.radius);this._results=t.results}catch(e){const t=e?.code;this._error=Ce(this._lang,"budget"===t?"err_budget":"err_google"),this._results=null}finally{this._busy=!1}}}async _add(e){if(!this.hass)return;const t=e.detail;this._results=this._results?.map(e=>e.place_id===t.place_id?{...e,is_favourite:!0}:e)??null;try{await(a=this.hass,s=t.place_id,r=t.name,n=t.cuisine,a.connection.sendMessagePromise({type:`${me}/favourite/add`,place_id:s,...r?{name:r}:{},...n?{cuisine:n}:{}}))}catch{this._results=this._results?.map(e=>e.place_id===t.place_id?{...e,is_favourite:!1}:e)??null,this._error=Ce(this._lang,"err_add",{name:t.name})}var a,s,r,n}async _remove(e){if(!this.hass)return;const t=this._state?.favourites.find(t=>t.place_id===e.detail);var a,s;t&&!window.confirm(Ce(this._lang,"confirm_remove",{name:t.name}))||(await(a=this.hass,s=e.detail,a.connection.sendMessagePromise({type:`${me}/favourite/remove`,place_id:s})),this._expanded=null)}_toggle(e){this._expanded=this._expanded===e.detail?null:e.detail}_focus(e){this._tab="all",this._expanded=e.detail,this.updateComplete.then(()=>{this.shadowRoot?.querySelector(`[data-pid="${CSS.escape(e.detail)}"]`)?.scrollIntoView({behavior:this._reduced?"auto":"smooth",block:"center"})})}_originText(){const e=this._state?.origin;if(!e)return"";const t=this._lang,a=this.hass?.states?.["zone.home"]?.attributes?.friendly_name,s=a&&"Home"!==a?a:Ce(t,"home");return"home"===e.source?Ce(t,"origin_home",{home:s}):"gps"===e.source?Ce(t,"origin_gps",{min:Math.max(0,Math.round(e.age_min??0))}):Ce(t,"origin_none")}_tiles(e){const t=this._state,a=this.hass?.config?.time_zone,s=this._lang;return q`<div class="grid">
      ${e.map((e,r)=>q`<dop-fav-tile
          data-pid=${e.place_id}
          class=${[this._reduced?"":"anim",this._expanded===e.place_id?"wide":""].filter(Boolean).join(" ")}
          style="--i:${r}"
          .fav=${e}
          .expanded=${this._expanded===e.place_id}
          .navApp=${t.nav_app}
          .photo=${this._photos[e.place_id]??e.photo}
          .timeZone=${a}
          .lang=${s}
          .travelMode=${t.travel_mode??"drive"}
        ></dop-fav-tile>`)}
    </div>`}render(){const e=this._state,t="compact"===this._config.layout;if(!e)return q`<ha-card><div class="stack"><div class="skeleton"></div><div class="skeleton"></div></div></ha-card>`;const a=this._visible(),s=e.next_event?e.favourites.find(t=>t.place_id===e.next_event.place_id)??null:null,r=e.budget.max_pct,n=this._lang;return q`<ha-card lang=${n}
      @toggle=${this._toggle}
      @remove-favourite=${this._remove}
      @focus-place=${this._focus}
      @search=${this._search}
      @clear-search=${()=>(this._results=null,this._error=null)}
      @add-favourite=${this._add}
    >
      <header>
        ${this._config.title?q`<h1>${this._config.title}</h1>`:G}
        <span class="origin">${this._originText()}</span>
      </header>
      <div class="stack">
        ${e.next_event?q`<dop-event-banner .event=${e.next_event} .fav=${s} .photo=${s?this._photos[s.place_id]??null:null} .timeZone=${this.hass?.config?.time_zone} .lang=${n} .travelMode=${e.travel_mode??"drive"}></dop-event-banner>`:G}
        ${!t&&this._config.show_search?q`<dop-search-bar .cuisines=${e.cuisines} .results=${this._results} .busy=${this._busy} .error=${this._error} .lang=${n}></dop-search-bar>`:G}
        ${t?G:q`<div class="tabs" role="tablist">
              <button class="tab" role="tab" aria-selected=${"nearby"===this._tab?"true":"false"} @click=${()=>this._tab="nearby"}>
                ${Ce(n,"tab_nearby",{km:e.radius_km})}
              </button>
              <button class="tab" role="tab" aria-selected=${"all"===this._tab?"true":"false"} @click=${()=>this._tab="all"}>
                ${Ce(n,"tab_all",{n:e.favourites.length})}
              </button>
            </div>`}
        ${a.length?this._tiles(a):q`<div class="empty">
              ${we("dine-out",64,"bi hero")}
              ${e.favourites.length&&t?q`<strong>${Ce(n,"empty_open_title")}</strong>${Ce(n,"empty_open_body")}`:e.favourites.length?q`<strong>${Ce(n,"empty_near_title")}</strong>${Ce(n,"empty_near_body")}`:q`<strong>${Ce(n,"empty_start_title")}</strong>${Ce(n,"empty_start_body")}`}
            </div>`}
      </div>
      ${this._config.show_budget&&!t?q`<footer title=${Ce(n,"budget_hint")}>
            ${Ce(n,"budget",{pct:r})}
            <span class="meter ${r>=80?"warn":""}"><span style="width:${Math.min(100,r)}%"></span></span>
          </footer>`:G}
    </ha-card>`}}tt.properties={hass:{attribute:!1},_config:{state:!0},_state:{state:!0},_tab:{state:!0},_expanded:{state:!0},_results:{state:!0},_busy:{state:!0},_error:{state:!0},_photos:{state:!0}},tt.styles=[Oe,n`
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
      /* Gold frame: the glowing dark card used across the rest of a gold-themed dashboard. */
      :host([frame="gold"]) ha-card {
        background: #1a1a1a;
        border: none;
        border-radius: 12px;
        box-shadow: 0 0 15px 3px rgba(255, 215, 0, 0.8);
        margin: 8px 0;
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
        align-items: stretch;
      }
      /* Tiles in a row share one height; the open tile gets the whole row so it never stretches its neighbour. */
      .grid > .wide {
        grid-column: 1 / -1;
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
    `],customElements.get("dine-out-planner-card")||customElements.define("dine-out-planner-card",tt);const at=window;at.customCards=at.customCards||[],at.customCards.some(e=>"dine-out-planner-card"===e.type)||at.customCards.push({type:"dine-out-planner-card",name:"Dine Out Planner",description:"Favourite restaurants with live opening hours, traffic and calendar checks.",preview:!0});export{Xe as CARD_VERSION,tt as DineOutPlannerCard};
