import { NextResponse } from "next/server"
import { PORTFOLIO_PROJECTS } from "@/data/portfolio"

export const dynamic = "force-dynamic"

const ASSET_PREFIX_PATTERN = "(?:_next|images|icon|apple-icon|favicon|fonts|assets)"

function rewritePortfolioHtml(html: string, origin: string): string {
  // 1. HTML 태그 속성(src, href, poster, srcSet)의 루트 상대 에셋 경로를 원본 도메인 절대 경로로 변환
  // (Next.js Flight payload는 Turbopack 청크 키 매칭을 위해 원본 그대로 유지하고, 런타임 DOM 훅으로 보정)
  const attrRegex = new RegExp(
    `(\\b(?:src|href|poster|srcSet|srcset)=["'])(\\/${ASSET_PREFIX_PATTERN}[^"']*)`,
    "gi",
  )
  let transformed = html.replace(attrRegex, `$1${origin}$2`)

  // 2. 런타임 동적 생성 이미지·스크립트·스타일시트(/images/..., /_next/...) 보정 + 홈 링크/History 가드
  const safeOriginJson = JSON.stringify(origin)
  const preBootScript = `<script id="fc-portfolio-preview-boot">(function(){
  var ORIGIN=${safeOriginJson};
  var ASSET_RE=/^\\/(?:_next|images|icon|apple-icon|favicon|fonts|assets)(?:\\/|$|\\.|\\?)/i;
  function fixUrl(v){return typeof v==="string"&&ASSET_RE.test(v)?ORIGIN+v:v;}
  function patchProp(proto,prop){
    try{
      var desc=Object.getOwnPropertyDescriptor(proto,prop);
      if(!desc||!desc.set)return;
      Object.defineProperty(proto,prop,{
        configurable:true,
        enumerable:desc.enumerable,
        get:function(){return desc.get?desc.get.call(this):"";},
        set:function(v){desc.set.call(this,fixUrl(v));}
      });
    }catch(_){}
  }
  var origSetAttr=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(name,value){
    var n=typeof name==="string"?name.toLowerCase():"";
    if((n==="src"||n==="href"||n==="poster")&&typeof value==="string"){
      value=fixUrl(value);
    }
    return origSetAttr.call(this,name,value);
  };
  var origGetAttr=Element.prototype.getAttribute;
  Element.prototype.getAttribute=function(name){
    var v=origGetAttr.call(this,name);
    var n=typeof name==="string"?name.toLowerCase():"";
    if((n==="src"||n==="href")&&typeof v==="string"&&v.indexOf(ORIGIN+"/_next/")===0){
      return v.slice(ORIGIN.length);
    }
    return v;
  };
  patchProp(HTMLImageElement.prototype,"src");
  patchProp(HTMLScriptElement.prototype,"src");
  patchProp(HTMLLinkElement.prototype,"href");
  try{
    var origReplace=history.replaceState;
    var origPush=history.pushState;
    history.replaceState=function(){try{return origReplace.apply(this,arguments);}catch(_){}};
    history.pushState=function(){try{return origPush.apply(this,arguments);}catch(_){}};
  }catch(_){}
  document.addEventListener("click",function(e){
    var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;
    if(!a)return;
    var href=a.getAttribute("href");
    if(href==="/"||href==="#"){
      e.preventDefault();
      window.scrollTo({top:0,behavior:"smooth"});
    }
  },true);
})();</script>`

  // 3. 가로 스크롤 및 우측 빈 여백 근본 차단 (sticky 애니메이션 보존을 위해 overflow-x: clip 사용)
  const overflowFixStyle = `<style id="fc-portfolio-overflow-fix">
html,body,main{
  overflow-x:clip !important;
  max-width:100% !important;
  overscroll-behavior-x:none !important;
}
</style>`

  if (/<head[^>]*>/i.test(transformed)) {
    transformed = transformed.replace(/<head[^>]*>/i, (match) => `${match}${preBootScript}`)
  } else {
    transformed = `${preBootScript}${transformed}`
  }

  if (/<\/head>/i.test(transformed)) {
    transformed = transformed.replace(/<\/head>/i, `${overflowFixStyle}</head>`)
  } else {
    transformed = `${overflowFixStyle}${transformed}`
  }

  return transformed
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params

  // 등록된 포트폴리오 항목만 허용 (임의 URL 프록시 차단)
  const project = PORTFOLIO_PROJECTS.find(
    (item) => item.slug === slug && Boolean(item.liveUrl),
  )

  if (!project?.liveUrl) {
    return NextResponse.json({ error: "Portfolio project not found" }, { status: 404 })
  }

  let targetUrl: URL
  try {
    targetUrl = new URL(project.liveUrl)
  } catch {
    return NextResponse.json({ error: "Invalid portfolio URL" }, { status: 400 })
  }

  try {
    const upstream = await fetch(targetUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; FindcategoryPortfolioPreview/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    })

    if (!upstream.ok) {
      return NextResponse.redirect(targetUrl.toString(), 307)
    }

    const html = await upstream.text()
    const rewritten = rewritePortfolioHtml(html, targetUrl.origin)

    return new NextResponse(rewritten, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=300",
        "X-Robots-Tag": "noindex",
      },
    })
  } catch {
    // 업스트림 요청 실패 시 원본 URL로 안전하게 폴백
    return NextResponse.redirect(targetUrl.toString(), 307)
  }
}
