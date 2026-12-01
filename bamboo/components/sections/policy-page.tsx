import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Container } from "@/components/ui/container";
import { PolicyHero } from "@/components/sections/policy-hero";
import { PromiseCta } from "@/components/home/promise-cta";
import type { CmsHero, CmsPolicyBlock, CmsPolicyPage } from "@/sanity/lib/content";
function PolicyBody({ blocks }: { blocks?: CmsPolicyBlock[] }) {
  if (!blocks?.length) return <p className="policy-copy">This section is being updated. Please contact us if you need help.</p>;
  return <div className="policy-body">{blocks.map((block, index) => { const text=block.children?.map((child)=>child.text??"").join(""); if(!text)return null; if(block.listItem)return <p className="policy-list-item" key={block._key??index}>{text}</p>; if(block.style==="h3")return <h3 key={block._key??index}>{text}</h3>; return <p key={block._key??index}>{text}</p>; })}</div>;
}
export function PolicyPage({ pages=[], page, heroImage, ctaContent }: { pages?: CmsPolicyPage[]; page?: CmsPolicyPage; heroImage?: unknown; ctaContent?: CmsHero }) {
  return <SiteShell><main className="policy-page"><PolicyHero title={page?.title} description={page?.description} image={heroImage} /><Container className="policy-layout"><aside className="policy-sidebar"><p className="policy-sidebar-label">HELP & INFORMATION</p><nav aria-label="Help and policy pages">{pages.map((item)=><Link className={`policy-nav-link${item.slug?.current===page?.slug?.current?" is-active":""}`} aria-current={item.slug?.current===page?.slug?.current?"page":undefined} href={`/policies/${item.slug?.current}`} key={item.slug?.current}><FileText size={17}/><span>{item.title}</span><span className="policy-nav-arrow">↗</span></Link>)}</nav><div className="policy-help"><span>Need a little help?</span><p>We’re happy to clarify anything here.</p><Link href="/contact">Contact our team <ArrowUpRight size={15}/></Link></div></aside><div className="policy-content">{page?<article className="policy-document"><header><span className="policy-document-kicker"><span className="policy-kicker-dot" aria-hidden="true" />VANA HOMEWARE</span><h2>{page.title}</h2><p>{page.description}</p><small>Last updated: {page.lastUpdated??"December 1, 2026"}</small></header>{page.sections?.map((section,index)=><section className="policy-section" id={section._key??`section-${index+1}`} key={section._key??index}><h3>{section.title}</h3><PolicyBody blocks={section.body}/></section>)}</article>:<article className="policy-document"><h2>Information unavailable</h2><p className="policy-copy">Please choose a topic from the sidebar or contact our team for help.</p></article>}</div></Container><PromiseCta content={ctaContent} /></main></SiteShell>;
}






