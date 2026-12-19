import {assetUrl} from './asset-url';
import React from 'react';
import {products} from './catalog';
import './home.css';
export default function Building({onEnter}){
 return <div className="home-page">
  <section className="home-hero" aria-label="GDI International online store">
   <div className="home-art">
    <picture><source media="(orientation: portrait) and (max-width: 900px)" srcSet={assetUrl('/images/home/hero-phone.webp')}/><img className="home-hero-image" src={assetUrl('/images/home/hero-wide.webp')} alt="GDI International Gems and Jewellery Sri Lanka — 360 online gem and jewellery store" fetchPriority="high"/></picture>
    <div className="home-effects" aria-hidden="true"><i className="home-glow atrium"/><i className="home-glow flag"/>{Array.from({length:8},(_,i)=><i key={i} className={`home-spark spark-${i}`} style={{animationDelay:`${i*.67}s`}}/>)}</div>
    <button className="home-enter" onClick={()=>{window.scrollTo(0,0);onEnter()}} aria-label="ENTER ONLINE STORE"><span className="home-sr">ENTER ONLINE STORE</span></button>
   </div>
   <a className="home-scroll" href="#academy">Discover GDI <span>↓</span></a>
  </section>
  <nav className="home-nav" aria-label="Home sections"><a href="#academy">GDI Academy</a><a href="#services">Services</a><a href="#collection">Collection</a><a href="#why-gdi">Why GDI</a><a href="#contact">Contact</a></nav>
  <section id="academy" className="home-section home-academy"><div><p className="home-eyebrow">KNOWLEDGE · CRAFT · DISCOVERY</p><h1>GDI Academy</h1></div><div><h2>A closer look at the world of gems.</h2><p>Explore gem heritage, mining and jewellery craftsmanship through the wall displays in our online showroom.</p><button className="home-cta" onClick={onEnter}>Explore the showroom <span>↗</span></button></div></section>
  <section id="services" className="home-section"><p className="home-eyebrow">EXPLORE AT YOUR OWN PACE</p><h2>Services</h2><div className="home-grid">{[['01','Virtual showroom','Walk through the Gems and Jewellery halls with floor-dot navigation.'],['02','Collection discovery','Approach a showcase and view individual gems and jewellery.'],['03','Personal enquiries','Save favourites to your enquiry cart and ask about details and availability.']].map(([n,title,text])=><article className="home-card" key={n}><span className="home-number">{n}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
  <section id="collection" className="home-section"><p className="home-eyebrow">FROM THE SHOWCASE</p><div className="home-section-title"><h2>Featured Collection</h2><button className="home-text-button" onClick={onEnter}>Explore inside ↗</button></div><div className="home-grid home-products">{[products[0],products[1],products[5]].filter(Boolean).map(p=><button className="home-product" onClick={onEnter} key={p.id}><img src={p.image} alt={p.name} loading="lazy"/><span>{p.hall==='gems'?'GEM COLLECTION':'JEWELLERY COLLECTION'}</span><h3>{p.name} <b>↗</b></h3></button>)}</div><p className="home-small">Please enquire to confirm specifications, availability and prices.</p></section>
  <section id="why-gdi" className="home-section home-why"><p className="home-eyebrow">A DIFFERENT WAY TO EXPLORE</p><h2>Why GDI</h2><div className="home-grid">{[['An immersive visit','Explore a 360° showroom from your phone, tablet or desktop.'],['Your own pace','Move between halls, return to a showcase and take a closer look.'],['A direct conversation','Build an enquiry list before confirming details with the store.']].map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>
  <section id="contact" className="home-section home-contact"><div><p className="home-eyebrow">LET’S START WITH YOUR COLLECTION</p><h2>Contact</h2><p>Interested in a gem or a piece of jewellery? Enter the store, select a product and use its enquiry option.</p><p className="home-small">Direct contact details will be published when confirmed.</p></div><button className="home-cta" onClick={onEnter}>Enter online store <span>→</span></button></section>
  <footer className="home-footer">GDI Gems &amp; Jewellery Online Store Sri Lanka</footer>
 </div>
}
