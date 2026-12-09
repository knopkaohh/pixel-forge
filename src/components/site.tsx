"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  Heart,
  Leaf,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Ban,
  BrushCleaning,
  Bubbles,
  Minus,
  MapPin,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  UserRound,
  Wind,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useShop } from "@/components/shop-provider";
import { useLiveCatalog } from "@/components/catalog-provider";
import {
  BACKING_PRICE,
  minPrice,
  productSizeCm,
  products,
  SIZE_FILTERS,
  specRows,
  toCartItem,
  type CatalogProduct,
} from "@/lib/products";
import { MessengerButtons } from "@/components/messenger-buttons";
import { MAX_HREF, PHONE_DISPLAY, PHONE_HREF, TELEGRAM_HREF } from "@/lib/contacts";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";
import { isCompleteRuPhone } from "@/lib/phone";
import { portfolioPhotos, socialLinks } from "@/lib/portfolio";
import { PhoneInput } from "@/components/phone-input";

import { RUG_MAX_CM, RUG_MIN_CM, rugQuote } from "@/lib/rug-quote";
const formatPrice = (price: number) => `${price.toLocaleString("ru-RU")} ₽`;


function Logo() {
  return (
    <Link href="/" className="brand" aria-label="Мэри Джут — главная">
      <img src="/images/logo.svg" alt="" className="brand-logo" />
      <img src="/images/logo-footer.svg" alt="" className="brand-logo brand-logo-on-dark" />
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { cartCount, favorites, cartPulse } = useShop();
  const [bagBump, setBagBump] = useState(false);
  useEffect(() => {
    if (!cartPulse) return;
    setBagBump(true);
    const timer = window.setTimeout(() => setBagBump(false), 450);
    return () => window.clearTimeout(timer);
  }, [cartPulse]);
  const nav = [
    ["Каталог", "/catalog"],
    ["О нас", "/about"],
    ["Доставка", "/delivery"],
    ["Оплата", "/payment"],
    ["Контакты", "/contacts"],
  ];
  const primaryNav = [
    ["Каталог", "/catalog"],
    ["О нас", "/about"],
    ["Индивидуальное изготовление", "/custom"],
    ["Доставка", "/delivery"],
    ["Оплата", "/payment"],
    ["Контакты", "/contacts"],
  ];
  const moreNav = [
    ["Акции", "/promotions"],
    ["Возврат и обмен", "/returns"],
    ["Гарантия качества", "/warranty"],
    ["Уход за изделиями", "/care"],
    ["Вопросы и ответы", "/faq"],
    ["Сертификаты", "/certificates"],
    ["Портфолио", "/portfolio"],
    ["Личный кабинет", "/account"],
    ["Политика конфиденциальности", "/privacy"],
    ["Пользовательское соглашение", "/terms"],
  ];

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
    <div className="topbar">
      <div className="announcement">Скидка 10% на заказ от 15 000 ₽ и 5% за самовывоз</div>
      <header className="site-header">
        <div className="shell header-inner">
          <Logo />
          <nav className="desktop-nav">
            {nav.map(([label, href]) => (
              <Link key={label} href={href}>{label}</Link>
            ))}
          </nav>
          <div className="header-actions">
            <a className="phone" href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            <Link className="header-icon fav" href="/favorites" aria-label="Избранное"><Heart />{favorites.length > 0 && <i>{favorites.length}</i>}</Link>
            <Link className="header-icon" href="/account" aria-label="Личный кабинет"><UserRound /></Link>
            <Link className={`header-icon bag${bagBump ? " bump" : ""}`} href="/cart" aria-label="Корзина"><ShoppingBag />{cartCount > 0 && <i>{cartCount}</i>}</Link>
            <a className="header-icon phone-link" href={PHONE_HREF} aria-label="Позвонить"><Phone /></a>
            <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Открыть меню"><Menu /></button>
          </div>
        </div>
      </header>
    </div>
      {open && (
        <div className="menu-overlay" onClick={() => setOpen(false)}>
          <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Меню сайта" onClick={event => event.stopPropagation()}>
            <div className="drawer-head"><Logo /><button onClick={() => setOpen(false)} aria-label="Закрыть меню"><X /></button></div>
            <div className="drawer-columns">
              <nav><span>Основное</span>{primaryNav.map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)}><span>{label}</span><ArrowRight /></Link>)}<Link href="/favorites" onClick={() => setOpen(false)}><span>Избранное</span><ArrowRight /></Link><Link href="/cart" onClick={() => setOpen(false)}><span>Корзина</span><ArrowRight /></Link></nav>
              <nav><span>Покупателям</span>{moreNav.map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)}><span>{label}</span><ArrowRight /></Link>)}</nav>
            </div>
            <div className="drawer-contact"><span>Нужна помощь с выбором?</span><a className="drawer-phone" href={PHONE_HREF}>{PHONE_DISPLAY}</a><div className="drawer-messengers"><a href={TELEGRAM_HREF} target="_blank" rel="noopener noreferrer">Telegram</a><a href={MAX_HREF} target="_blank" rel="noopener noreferrer">Макс</a></div></div>
          </div>
        </div>
      )}
    </>
  );
}

const marketplaces = [
  { mark: "WB", name: "Wildberries", href: "https://www.wildberries.ru/seller/4489192" },
  { mark: "OZ", name: "Ozon", href: "https://www.ozon.ru/seller/meri-dzhut/products/?__rr=1" },
  { mark: "ЯМ", name: "Яндекс Маркет", href: "https://market.yandex.ru/business--meri-dzhut/197693890?clid=703&generalContext=t%3DshopInShop%3Bi%3D1%3Bbi%3D197693890%3B&searchContext=sins_ctx" },
];

export function Footer() {
  const live = useLiveCatalog();

  return (
    <footer className="footer" id="contacts">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>Интерьерные изделия из натурального джута.<br />Собственное производство с душой — в России.</p>
          <div className="socials">{socialLinks.map(item => <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.name}>{item.label}</a>)}</div>
          <div className="footer-contact">
            <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
            <p>пн–пт, 10:00–19:00 (МСК)<br />Россия, г. Ульяновск, ул. Карла Либкнехта, д. 5</p>
          </div>
        </div>
        <div><h4>Каталог</h4>{live.categories.map(cat => <Link key={cat.name} href={cat.href}>{cat.name}</Link>)}</div>
        <div><h4>О компании</h4><Link href="/about">О нас</Link><Link href="/portfolio">Портфолио</Link><Link href="/contacts">Контакты</Link><Link href="/faq">Вопросы и ответы</Link><Link href="/certificates">Сертификаты</Link></div>
        <div><h4>Покупателям</h4><Link href="/custom">Индивидуальное изготовление</Link><Link href="/delivery">Доставка</Link><Link href="/payment">Оплата</Link><Link href="/returns">Возврат</Link><Link href="/warranty">Гарантия</Link><Link href="/care">Уход за изделиями</Link><Link href="/promotions">Акции</Link><Link href="/calculator">Свой размер</Link></div>
        <div><h4>Документы</h4><Link href="/privacy">Политика конфиденциальности</Link><Link href="/terms">Пользовательское соглашение</Link></div>
      </div>
      <div className="shell footer-markets">
        <span>Также на маркетплейсах</span>
        <div>
          {marketplaces.map(item => (
            <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer">
              <i>{item.mark}</i>
              {item.name}
            </a>
          ))}
        </div>
      </div>
      <div className="shell footer-bottom"><span>© 2026 Мэри Джут</span><span><Link href="/privacy">Политика конфиденциальности</Link> · <Link href="/terms">Пользовательское соглашение</Link></span></div>
    </footer>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return <><Header /><main>{children}</main><Footer /></>;
}

function SectionTitle({ children, link }: { children: React.ReactNode; link?: string }) {
  return <div className="section-heading"><h2>{children}</h2>{link && <Link href={link}>Смотреть все <ArrowRight /></Link>}</div>;
}

function ProductCard({ product = products[0] }: { product?: CatalogProduct }) {
  const { addToCart, toggleFavorite, isFavorite } = useShop();
  const [added, setAdded] = useState(false);
  const liked = isFavorite(product.id);
  const href = `/product/${product.slug}`;
  const price = minPrice(product);
  const soon = Boolean(product.comingSoon);
  return (
    <article className={`product-card${soon ? " soon" : ""}`}>
      <Link href={href} className="product-image">
        <Image src={product.image} alt={product.name} fill sizes="(max-width: 700px) 50vw, 25vw" unoptimized />
        {soon ? <span className="product-badge">Скоро</span> : product.onOrder ? <span className="product-badge order">Под заказ</span> : null}
      </Link>
      <button className={`heart ${liked ? "active" : ""}`} onClick={() => toggleFavorite({ id: product.id, name: product.name, price, image: product.image })} aria-label="Добавить в избранное" aria-pressed={liked}><Heart /></button>
      <div className="product-copy">
        <Link href={href}><h3>{product.name}</h3></Link>
        <p>{soon ? "Коллекция готовится к публикации" : product.onOrder ? "Натуральный джут · под заказ" : "Натуральный джут · в наличии"}</p>
        <div className="product-bottom">
          {soon ? <strong>Скоро в каталоге</strong> : <strong>{formatPrice(price)}</strong>}
          {!soon && <button className={added ? "added" : ""} aria-label={added ? "Добавлено в корзину" : "В корзину"} onClick={() => { addToCart(toCartItem(product)); setAdded(true); }}>{added ? <Check /> : <ShoppingBag />}</button>}
        </div>
      </div>
    </article>
  );
}

function Benefits() {
  return (
    <div className="benefits shell">
      <div><Leaf /><span><b>Ручная работа</b>Сделано с душой</span></div>
      <div><Sparkles /><span><b>Собственное производство</b>В России</span></div>
      <div><PackageCheck /><span><b>Натуральные материалы</b>100% джут</span></div>
      <div><Truck /><span><b>Доставка по всей России</b>Озон и СДЭК</span></div>
    </div>
  );
}

const heroSlides = [
  { alt: "Круглый джутовый ковёр у кресла" },
  { alt: "Круглый джутовый ковёр в спальне" },
  { alt: "Крупный план круглого джутового ковра" },
];

export function HomePage() {
  const live = useLiveCatalog();
  const [homeFaqOpen, setHomeFaqOpen] = useState<number | null>(null);
  const [heroSlide, setHeroSlide] = useState(0);
  const homeFaqs = [
    ["Как ухаживать за изделиями?", "Используйте сухую чистку мягкой щёткой или пылесосом на небольшой мощности. Не замачивайте изделие полностью."],
    ["Можно ли заказать свой размер?", "Да. На странице индивидуального изготовления — сроки и условия, в калькуляторе можно прикинуть стоимость. Мастер подтвердит итог до начала работы."],
    ["Почему новое изделие имеет запах?", "Это естественный аромат натурального джута. После проветривания он становится значительно слабее в течение нескольких дней."],
  ];

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(() => setHeroSlide((current) => (current + 1) % heroSlides.length), 7000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <Page>
      <section className="hero">
        <div className="hero-slides">
          {heroSlides.map((slide, index) => (
            <picture className={`${heroSlide === index ? "active" : ""}${index === 2 ? " detail" : ""}`} key={slide.alt}>
              <source media="(max-width: 900px)" srcSet={`/images/hero/slide-${index + 1}-mobile.jpg`} />
              <img src={`/images/hero/slide-${index + 1}-desktop.jpg`} alt={slide.alt} />
            </picture>
          ))}
        </div>
        <div className="hero-content">
          <p className="hero-draft">Сайт в разработке</p>
          <p className="hero-kicker"><i /><span>Натуральные материалы<br />для уютного дома</span></p>
          <h1>Природный<br />уют в вашем<br />доме</h1>
          <span>Ковры, корзины, панно и декор ручной работы из натурального джута</span>
          <Button className="hero-cta" render={<Link href="/catalog" />}>Перейти в каталог <ArrowRight /></Button>
        </div>
        <div className="hero-index">
          {heroSlides.map((slide, index) => (
            <button type="button" className={heroSlide === index ? "active" : ""} key={slide.alt} onClick={() => setHeroSlide(index)} aria-label={`Фото ${index + 1}`}>
              {index === 0 && <i />}0{index + 1}
            </button>
          ))}
        </div>
      </section>
      <Benefits />
      <section className="shell section">
        <SectionTitle link="/catalog">Популярные товары</SectionTitle>
        <div className="product-grid">{live.featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>
      <section className="shell bespoke">
        <img src="/images/logo-footer.svg" alt="Мэри Джут" className="bespoke-logo" />
        <div className="bespoke-top">
          <div>
            <p className="eyebrow">На заказ</p>
            <h2>Нужен ковёр другого размера?</h2>
            <p className="bespoke-lead">Изготовим джутовый ковёр по вашим размерам — для комнаты, конкретной зоны или в подарок. Подберём подходящий вариант, рассчитаем стоимость и приступим к работе только после вашего согласия.</p>
          </div>
          <div className="bespoke-actions">
            <Button render={<Link href="/calculator" />}>Рассчитать стоимость <ArrowRight /></Button>
            <span>Вы заранее знаете стоимость и сроки изготовления.</span>
          </div>
        </div>
        <ul className="bespoke-facts">
          <li><b>5–10 дней</b><span>обычный срок изготовления после согласования заказа</span></li>
          <li><b>Оплата</b><span>после согласования всех деталей. Если производство ещё не началось, предоплату можно вернуть</span></li>
          <li><b>Фото готового ковра</b><span>перед отправкой покажем результат и дождёмся вашего подтверждения</span></li>
        </ul>
        <p className="bespoke-legal">Ковры, изготовленные по индивидуальным размерам, имеют особые условия возврата. Если с изделием что-то не так или обнаружен производственный дефект, мы обязательно разберёмся в ситуации. Подробнее: <Link href="/custom">Как оформить заказ</Link> · <Link href="/delivery">Доставка</Link> · <Link href="/returns">Возврат и обмен</Link>.</p>
      </section>
      <section className="shell section">
        <SectionTitle link="/catalog">Категории</SectionTitle>
        <div className="category-grid">
          {live.categories.map((cat) => <Link href={cat.href} className={`category-card${cat.soon ? " soon" : ""}`} key={cat.name}><div className="category-image"><Image src={cat.image} alt={cat.name} fill sizes="33vw" unoptimized loading="eager" /><i><ArrowRight /></i></div><span>{cat.name}<small>{cat.soon ? "Скоро в каталоге" : "Смотреть коллекцию"}</small></span></Link>)}
        </div>
      </section>
      <section className="shell promo">
        <Image src="/images/workshop.jpg" alt="Пошив ковра из джута" fill sizes="100vw" unoptimized />
        <div><small>За кулисами производства</small><p>Наши изделия рождаются<br />с любовью к деталям</p><span>Посмотрите, как создаётся натуральный уют</span><Button variant="secondary" render={<Link href="/about" />}>Смотреть историю <ArrowRight /></Button></div>
        <Link className="play-button" href="/about" aria-label="Смотреть историю компании">▶</Link>
      </section>
      <section className="shell section interiors">
        <SectionTitle>Фото в интерьере</SectionTitle>
        <div className="interior-grid">
          {[
            ["/images/interiors/01-kover-150.jpg", "Круглый ковёр 150 см у камина", "/product/w014"],
            ["/images/interiors/02-kover-200.jpg", "Круглый ковёр 200 см в гостиной", "/product/w018"],
            ["/images/interiors/03-oval-150.jpg", "Овальный ковёр 80×150 см в гостиной", "/product/w017"],
            ["/images/interiors/04-oval-120.jpg", "Овальный ковёр 80×120 см у дивана", "/product/w008"],
            ["/images/interiors/05-oval-100.jpg", "Овальный ковёр 60×100 см у окна", "/product/w005"],
            ["/images/interiors/06-bedroom.jpg", "Круглый ковёр в спальне", "/product/w003"],
            ["/images/interiors/07-living.jpg", "Круглый ковёр в гостиной", "/product/w002"],
            ["/images/interiors/08-table.jpg", "Сервировка стола джутовыми салфетками", "/product/w010"],
          ].map(([src, alt, href]) => (
            <Link href={href} key={src}>
              <Image src={src} alt={alt} fill sizes="(max-width: 700px) 50vw, 25vw" />
            </Link>
          ))}
        </div>
      </section>
      <section className="shell home-bottom-grid">
        <div className="faq-preview"><span>Помогаем с выбором</span><h2>Частые вопросы</h2>{homeFaqs.map(([question, answer], i) => <div className={`home-faq-item ${homeFaqOpen === i ? "open" : ""}`} key={question}><button type="button" onClick={() => setHomeFaqOpen(homeFaqOpen === i ? null : i)} aria-expanded={homeFaqOpen === i}><b>0{i + 1}</b><span>{question}</span><Plus /></button>{homeFaqOpen === i && <p>{answer}</p>}</div>)}<Link href="/faq">Все вопросы <ArrowRight /></Link></div>
      </section>
    </Page>
  );
}

export function CatalogPage({ initialCategory = "Все", categorySlug = "" }: { initialCategory?: string; categorySlug?: string } = {}) {
  const router = useRouter();
  const live = useLiveCatalog();
  const fromSlug = categorySlug ? live.nameForSlug(categorySlug) : "";
  const requested = fromSlug || (initialCategory && live.tabs.includes(initialCategory) ? initialCategory : "Все");
  const [category, setCategory] = useState(requested || "Все");
  function selectCategory(next: string) {
    if (!live.tabs.includes(next)) return;
    setCategory(next);
    const slug = live.slugFor(next);
    router.push(next === "Все" || !slug ? "/catalog" : `/catalog/${slug}`);
  }
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category") || requested;
    if (live.tabs.includes(fromUrl)) setCategory(fromUrl);
  }, [requested, live.tabs]);
  const [maxPrice, setMaxPrice] = useState(15000);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
  const [sizeFilters, setSizeFilters] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const itemsInCategory = live.all.filter(item => item.category === category);
  const liveCategory = live.categories.find(item => item.name === category);
  const soon = category !== "Все" && (Boolean(liveCategory?.soon) || (itemsInCategory.length > 0 && itemsInCategory.every(item => item.comingSoon)));
  const activeFilterCount = sizeFilters.length + (maxPrice < 15000 ? 1 : 0) + (query.trim() ? 1 : 0);
  const soonItem = itemsInCategory.find(item => item.comingSoon);
  const filteredProducts = useMemo(() => {
    if (soon) return [];
    const result = live.sale.filter(product => {
      const size = productSizeCm(product);
      const sizeOk = sizeFilters.length === 0 || SIZE_FILTERS.some(filter => sizeFilters.includes(filter.id) && filter.match(size));
      return (category === "Все" || product.category === category)
        && minPrice(product) <= maxPrice
        && product.name.toLocaleLowerCase("ru").includes(query.trim().toLocaleLowerCase("ru"))
        && sizeOk;
    });
    if (sort === "price-asc") return [...result].sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === "price-desc") return [...result].sort((a, b) => minPrice(b) - minPrice(a));
    return result;
  }, [category, live.sale, maxPrice, query, sort, soon, sizeFilters]);

  useEffect(() => {
    if (requested && live.tabs.includes(requested)) setCategory(requested);
  }, [requested, live.tabs]);

  useEffect(() => {
    live.sale.forEach(item => {
      const preload = new window.Image();
      preload.src = item.image;
    });
  }, [live.sale]);

  if (categorySlug && live.ready && !fromSlug && !initialCategory) {
    return <Page><div className="shell section"><h1>Категория не найдена</h1><p><Link href="/catalog">Вернуться в каталог</Link></p></div></Page>;
  }

  return (
    <Page>
      <section className="page-hero compact">
        <Image src="/images/hero.png" alt="" fill priority />
        <div className="hero-shade" /><div className="shell"><p>Главная / Каталог{category !== "Все" ? ` / ${category}` : ""}</p><h1>{category === "Все" ? "Каталог" : category}</h1><span>Натуральные материалы, ручная работа<br />и тепло вашего дома</span></div>
      </section>
      <section className="shell catalog-section">
        <div className="catalog-tabs">{live.tabs.map(t => <button key={t} onClick={() => selectCategory(t)} className={category === t ? "selected" : ""}>{t}</button>)}</div>
        <div className="catalog-layout">
          <button
            type="button"
            className={`filters-toggle${filtersOpen ? " is-open" : ""}`}
            onClick={() => setFiltersOpen(open => !open)}
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal />
            Фильтры
            {activeFilterCount > 0 && <i>{activeFilterCount}</i>}
          </button>
          <aside className={`filters${filtersOpen ? " is-open" : ""}`}>
            <div className="catalog-search"><h4>Поиск</h4><div><Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Найти изделие" /><Search /></div></div>
            <div className="price-filter"><h4>Цена до <b>{formatPrice(maxPrice)}</b></h4><div><Input value="1 000" readOnly /><span>—</span><Input value={maxPrice.toLocaleString("ru-RU")} readOnly /></div><input type="range" min="1000" max="15000" step="500" value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} /></div>
            <div className="filter-group">
              <h4>Размер</h4>
              {SIZE_FILTERS.map(filter => (
                <label key={filter.id}>
                  <Checkbox
                    checked={sizeFilters.includes(filter.id)}
                    onCheckedChange={checked => {
                      setSizeFilters(current => checked === true
                        ? [...current, filter.id]
                        : current.filter(id => id !== filter.id));
                    }}
                  />
                  {filter.label}
                </label>
              ))}
            </div>
          </aside>
          <div className="catalog-content">
            {soon ? (
              <div className="catalog-soon-block">
                <div className="catalog-soon">
                  <Leaf />
                  <h3>Позиции ещё в разработке</h3>
                  <p>Коллекция «{category}» скоро появится в каталоге. Пока можно выбрать ковры и сервировку стола.</p>
                  <Button variant="outline" onClick={() => selectCategory("Все")}>Смотреть доступные изделия</Button>
                </div>
                {soonItem && (
                  <div className="soon-preview-grid">
                    {soonItem.images.slice(0, 4).map((src) => (
                      <figure className="soon-preview" key={src}>
                        <Image src={src} alt={soonItem.name} fill sizes="(max-width: 700px) 50vw, 25vw" unoptimized />
                        <span>Скоро</span>
                      </figure>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="catalog-toolbar"><span>Найдено: {filteredProducts.length} товаров</span><label>Сортировка<select value={sort} onChange={event => setSort(event.target.value)}><option value="popular">По популярности</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option></select><ChevronDown /></label></div>
                <div className="product-grid catalog-products">
                  {filteredProducts.map(p => <ProductCard key={p.id} product={p} />)}
                </div>
                {filteredProducts.length === 0 && <div className="catalog-empty"><Search /><h3>Ничего не найдено</h3><p>Измените категорию, цену, размер или поисковый запрос.</p><Button variant="outline" onClick={() => { selectCategory("Все"); setMaxPrice(15000); setQuery(""); setSizeFilters([]); }}>Сбросить фильтры</Button></div>}
              </>
            )}
          </div>
        </div>
      </section>
      <section className="shell catalog-cta"><Image src="/images/basket.png" alt="" fill /><div><p>Не нашли что искали?</p><h2>Закажите индивидуальный<br />размер изделия</h2><Button render={<Link href="/calculator" />}>Рассчитать цену</Button></div></section>
    </Page>
  );
}

export function CalculatorPage() {
  const [shape, setShape] = useState("Круг");
  const [size, setSize] = useState<number | "">(100);
  const [length, setLength] = useState<number | "">(140);
  const [backing, setBacking] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [requestState, setRequestState] = useState<"idle" | "sending" | "sent" | "saved" | "error">("idle");
  const sizeNumber = size === "" ? 0 : size;
  const lengthNumber = length === "" ? 0 : length;
  const calculation = useMemo(
    () => rugQuote({ shape, size: sizeNumber, length: lengthNumber, backing }),
    [shape, sizeNumber, lengthNumber, backing],
  );
  function readCentimeters(value: string): number | "" {
    if (value.trim() === "") return "";
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : "";
  }

  return (
    <Page>
      <section className="page-hero calc-hero"><Image src="/images/hero.png" alt="" fill priority /><div className="hero-shade" /><div className="shell"><p>Главная / Калькулятор</p><h1>Калькулятор стоимости</h1><span>Рассчитайте стоимость ковра<br />по вашим размерам</span></div></section>
      <section className="shell calculator">
        <div className="steps"><span className="active">1 <b>Параметры</b></span><i /><span>2 <b>Расчёт</b></span><i /><span>3 <b>Заявка</b></span></div>
        <div className="calculator-grid">
          <div className="calc-form">
            <h3>Тип изделия</h3>
            <div className="choice-row"><button className="selected" type="button">Ковёр</button></div>
            <h3>Форма</h3>
            <div className="shape-row">{["Круг", "Овал"].map(v => <button onClick={() => setShape(v)} className={shape === v ? "selected" : ""} key={v}><span className={v === "Круг" ? "round" : "oval"} />{v}</button>)}</div>
            <h3>Размеры (см)</h3>
            <div className="field-grid"><label>Ширина / диаметр<Input type="number" value={size} onChange={e => setSize(readCentimeters(e.target.value))} min={RUG_MIN_CM} max={RUG_MAX_CM} /><small>от {RUG_MIN_CM} до {RUG_MAX_CM} см</small></label>{shape === "Овал" && <label>Длина<Input type="number" value={length} onChange={e => setLength(readCentimeters(e.target.value))} min={RUG_MIN_CM} max={RUG_MAX_CM} /><small>от {RUG_MIN_CM} до {RUG_MAX_CM} см</small></label>}</div>{!calculation.inRange && <p className="calc-limit">Такой размер не шьём. Берём ковры от {RUG_MIN_CM} до {RUG_MAX_CM} см по каждой стороне.</p>}
            <h3>Материал</h3>
            <div className="choice-row option-choices"><button className="selected" type="button">Натуральный джут</button></div>
            <h3>Оттенок</h3>
            <div className="calc-colors"><button className="selected" type="button"><i style={{ background: "#d5bd91" }} />Натуральный</button></div>
            <h3>Дополнительные опции</h3>
            <div className="extra-options"><button type="button" className={backing ? "selected" : ""} onClick={() => setBacking(!backing)}><i>{backing && <Check />}</i><span>Антискользящее покрытие<small>натуральный латекс, ручное нанесение · + 200 ₽</small></span></button></div>
            <label className="calc-check"><Checkbox defaultChecked />Я согласен с отклонением готового изделия ± 2 см</label>
          </div>
          <aside className="estimate-card">
            <p>Примерная стоимость</p><strong>{calculation.inRange ? `${calculation.total.toLocaleString("ru-RU")} ₽` : "—"}</strong>{!calculation.inRange && <span className="calc-limit">Нужен размер от {RUG_MIN_CM} до {RUG_MAX_CM} см</span>}<div className="estimate-spec"><span>Ковёр</span><span>{shape}</span><span>{shape === "Овал" ? `${size === "" ? "—" : size} × ${length === "" ? "—" : length} см` : `Ø ${size === "" ? "—" : size} см`}</span><span>Натуральный джут</span>{backing && <span>Антискользящее покрытие</span>}</div><div className="estimate-lead"><Input value={leadName} onChange={e => setLeadName(e.target.value)} placeholder="Ваше имя" /><PhoneInput value={leadPhone} onValueChange={setLeadPhone} /></div><Button disabled={!calculation.inRange || !leadName || !isCompleteRuPhone(leadPhone) || requestState === "sending" || requestState === "sent" || requestState === "saved"} onClick={async () => { setRequestState("sending"); try { const response = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "calculator", contact: { name: leadName, phone: leadPhone }, calculation: { shape, size: sizeNumber, length: lengthNumber, material: "Натуральный джут", color: "Натуральный", backing, ...calculation } }) }); const data = await response.json().catch(() => ({})); setRequestState(response.ok ? (data.telegram === false ? "saved" : "sent") : "error"); } catch { setRequestState("error"); } }}>{requestState === "sending" ? "Отправляем..." : requestState === "sent" ? "Заявка отправлена" : requestState === "saved" ? "Заявка сохранена" : "Отправить заявку"} <ArrowRight /></Button>{requestState === "error" && <p className="calc-limit">Не удалось отправить. Проверьте интернет и нажмите ещё раз.</p>}{requestState === "saved" && <p className="calc-limit">В Telegram с хостинга сообщение не ушло. Копия отправлена на meryjute@bk.ru.</p>}<Image src="/images/products/w014/1.jpg" alt="Круглый джутовый ковёр" width={420} height={420} />
          </aside>
        </div>
      </section>
      <section className="shell how"><h2>Как это работает?</h2><div>{["Выберите форму ковра", "Укажите желаемые размеры", "Получите расчёт и оставьте заявку"].map((t, i) => <article key={t}><b>0{i + 1}</b><span>{t}</span></article>)}</div><p>Круг считаем спиралью джута толщиной 8 мм от центра. Для овала берём среднее двух сторон и добавляем 15% — на него уходит больше каната. Шьём от {RUG_MIN_CM} до {RUG_MAX_CM} см.</p></section>
    </Page>
  );
}

export function ProductPage({ slug }: { slug: string }) {
  const live = useLiveCatalog();
  const product = live.productBySlug(slug);
  const router = useRouter();
  const { addToCart, toggleFavorite, isFavorite } = useShop();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [backing, setBacking] = useState(false);
  const [activeTab, setActiveTab] = useState<"Описание" | "Характеристики">("Описание");
  const comingSoon = Boolean(product?.comingSoon);
  const siblings = product ? live.sale.filter(item => item.family === product.family) : [];
  const gallery = (product?.images.length ? product.images : [product?.image || ""]).filter(Boolean);
  const [imageIndex, setImageIndex] = useState(0);
  const image = gallery[imageIndex] ?? gallery[0] ?? product?.image ?? "";
  const related = product ? live.sale.filter(item => item.id !== product.id).slice(0, 4) : [];
  const tabs = ["Описание", "Характеристики"] as const;
  const rugBacking = product?.category === "Ковры";
  const unitPrice = (product?.price ?? 0) + (rugBacking && backing ? BACKING_PRICE : 0);

  useEffect(() => {
    setQty(1);
    setAdded(false);
    setBacking(false);
    setActiveTab("Описание");
    setImageIndex(0);
  }, [product?.id]);

  if (!product && !live.ready) {
    return <Page><div className="shell section">Открываем товар…</div></Page>;
  }
  if (!product) {
    return <Page><div className="shell section"><h1>Товар не найден</h1><p><Link href="/catalog">Вернуться в каталог</Link></p></div></Page>;
  }

  return (
    <Page>
      <div className="shell breadcrumb">Главная / {product.category} / {product.name}</div>
      <section className="shell product-detail">
        <div className="gallery">
          <div className="main-image">
            <Image src={image} alt={product.name} fill priority sizes="(max-width: 700px) 100vw, 520px" unoptimized />
            {!comingSoon && product.onOrder && <span className="product-badge order">Под заказ</span>}
            {gallery.length > 1 && (
              <>
                <button type="button" className="gallery-nav prev" onClick={() => setImageIndex((gallery.length + imageIndex - 1) % gallery.length)} aria-label="Предыдущее фото"><ArrowLeft /></button>
                <button type="button" className="gallery-nav next" onClick={() => setImageIndex((imageIndex + 1) % gallery.length)} aria-label="Следующее фото"><ArrowRight /></button>
              </>
            )}
            <button className={isFavorite(product.id) ? "active" : ""} onClick={() => toggleFavorite({ id: product.id, name: product.name, price: product.price, image })}>
              <Heart />
            </button>
          </div>
          {gallery.length > 1 && (
            <div className="thumbnails">
              {gallery.map((src, index) => (
                <button type="button" className={imageIndex === index ? "active" : ""} onClick={() => setImageIndex(index)} key={`${src}-${index}`} aria-label={`Фото ${index + 1}`}>
                  <Image src={src} alt="" fill sizes="72px" unoptimized />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          {comingSoon ? <strong className="detail-price">Скоро в каталоге</strong> : <strong className="detail-price">{formatPrice(unitPrice)}</strong>}
          {siblings.length > 1 && (
            <div className="option">
              <label>{product.variantKind === "set" ? "Комплектация" : "Размер"}</label>
              <div>{siblings.map(item => <button type="button" className={item.id === product.id ? "selected" : ""} onClick={() => router.push(`/product/${item.slug}`)} key={item.id}>{item.sizeLabel}</button>)}</div>
            </div>
          )}
          {rugBacking && !comingSoon && (
            <div className="extra-options product-backing">
              <button type="button" className={backing ? "selected" : ""} onClick={() => { setBacking(!backing); setAdded(false); }}>
                <i>{backing && <Check />}</i>
                <span>Антискользящее покрытие<small>натуральный латекс, ручное нанесение · + {BACKING_PRICE} ₽</small></span>
              </button>
            </div>
          )}
          {comingSoon ? (
            <div className="soon-buy">
              <p>Позиция ещё в разработке. Коллекция скоро появится в продаже.</p>
              <Button render={<Link href="/catalog" />}>Смотреть доступные изделия</Button>
            </div>
          ) : (
            <div className="buy-row">
              <div className="counter">
                <button onClick={() => setQty(Math.max(1, qty - 1))}><Minus /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(qty + 1)}><Plus /></button>
              </div>
              <Button className={added ? "added" : ""} onClick={() => { addToCart(toCartItem(product, undefined, rugBacking && backing), qty); setAdded(true); }}>{added ? "Добавлено" : "В корзину"} {added ? <Check /> : <ShoppingBag />}</Button>
            </div>
          )}
          <div className="mini-benefits"><span><PackageCheck />Быстрая доставка</span><span><Sparkles />Натуральный джут</span><span><Truck />Возможен возврат</span></div>
        </div>
      </section>
      <section className="shell product-description">
        <div className="description-copy">
          <div className="description-tabs">{tabs.map(tab => <button className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)} key={tab}>{tab}</button>)}</div>
          {activeTab === "Описание" && (
            <div className="tab-panel">
              {product.description.split("\n\n").map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              {product.category === "Ковры" && (
                <div className="care-block">
                  <h3>Уход</h3>
                  <ul>
                    <li><i><Bubbles /></i>Влажная чистка намыленной губкой</li>
                    <li><i><BrushCleaning /></i>Сухая чистка</li>
                    <li><i><Wind /></i>Можно пылесосить</li>
                    <li className="forbidden"><i><Ban /></i>Стирать запрещено</li>
                  </ul>
                </div>
              )}
            </div>
          )}
          {activeTab === "Характеристики" && (
            <div className="spec-table">{specRows(product).map(([key, value]) => <div key={key}><span>{key}</span><b>{value}</b></div>)}</div>
          )}
        </div>
        <figure className="description-photo">
          <Image src={gallery[1] ?? gallery[0] ?? product.image} alt={product.name} fill sizes="(max-width: 700px) 100vw, 420px" unoptimized />
        </figure>
      </section>
      {related.length > 0 && <section className="shell section"><SectionTitle>Похожие товары</SectionTitle><div className="product-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div></section>}
    </Page>
  );
}

export function AboutPage() {
  const preview = portfolioPhotos.slice(0, 6);
  return (
    <Page>
      <section className="page-hero about-hero"><Image src="/images/workshop.jpg" alt="Пошив ковра из джута" fill priority unoptimized /><div className="hero-shade" /><div className="shell"><p>Главная / О нас</p><h1>О нас</h1><span>История, которая началась со школьного проекта</span></div></section>
      <article className="shell about-story">
        <p className="eyebrow">Алёна и Стася</p>
        <h2>Мэри Джут — история, которая началась со школьного проекта</h2>
        <div className="about-copy">
          <p>Создаём уют для вашего дома из натурального джута. С душой, вниманием к деталям и любовью к своему делу.</p>
          <p>Привет! Мы — Алёна и Стася, основательницы «Мэри Джут». Когда-то мы просто хотели придумать интересный проект для школьного конкурса. Сегодня у нас собственное производство интерьерных изделий из джута, любимое дело и большая мечта — помогать людям создавать дома, в которые хочется возвращаться.</p>
          <p>Расскажем, как всё начиналось.</p>
        </div>
        <h3>От школьной идеи до собственного производства</h3>
        <div className="about-copy">
          <p>Всё началось в 2024 году. Мы участвовали в школьном конкурсе по предпринимательству, где нужно было придумать бизнес-идею и представить её жюри. Мы долго искали то, что было бы не только интересно нам самим, но и могло бы приносить пользу людям.</p>
          <p>Так появилась идея создавать корзины и плейсматы из натуральных материалов. Мы решили попробовать сделать их своими руками. Тогда это казалось небольшим экспериментом, который должен был закончиться вместе с конкурсом.</p>
          <p>Но всё получилось совсем иначе.</p>
          <p>Наш проект получил хорошие отзывы, а мы выиграли грант на развитие бизнеса. На эти деньги приобрели первые производственные машинки и начали воплощать задуманное в жизнь. Сначала изделия заказывали знакомые, затем о нас стали узнавать люди, которые никогда нас не видели. И каждый новый заказ убеждал нас: то, что мы делаем, действительно кому-то нужно.</p>
          <p>Постепенно маленький проект вырос в настоящее производство. Мы расширили ассортимент, начали создавать ковры для дома и задумались о том, каким хотим видеть наш бренд в будущем.</p>
          <p>Так появилась «Мэри Джут» — дело, в которое мы вкладываем не только время и силы, но и частичку себя.</p>
        </div>
        <h3>Почему именно джут?</h3>
        <div className="about-copy">
          <p>Нам всегда нравились натуральные материалы, спокойные оттенки и вещи, которые не перегружают интерьер, а делают его гармоничнее. Так мы и остановились на джуте.</p>
          <p>Джут — натуральное растительное волокно с характерной фактурой и красивым тёплым оттенком. Он привлекает нас своей выразительностью, прочностью и тем, как естественно вписывается в самые разные интерьеры.</p>
          <p>Нам хотелось создавать изделия, которые не просто выполняют свою функцию, а меняют ощущение пространства. Ковёр, который объединяет мебель в единую композицию. Салфетка, которая делает обычный завтрак немного уютнее. Подставка, благодаря которой даже небольшая деталь на столе выглядит продуманно.</p>
          <p>Мы верим, что уют складывается именно из таких мелочей. Необязательно полностью менять интерьер, чтобы сделать дом красивее. Иногда достаточно одной детали, выбранной с любовью.</p>
          <p>Поэтому в основе «Мэри Джут» — натуральная фактура, сдержанные цвета, лаконичные формы и внимание к качеству.</p>
        </div>
        <h3>Создаём сами — от идеи до готового изделия</h3>
        <div className="about-copy">
          <p>За каждым изделием «Мэри Джут» стоит наша работа. Мы самостоятельно развиваем производство, продумываем ассортимент, подбираем материалы и следим за тем, чтобы готовые изделия соответствовали нашим представлениям о качестве.</p>
          <p>Для нас важно не просто выпустить очередную модель, а создать вещь, которую захочется оставить в доме надолго.</p>
          <p>Мы используем производственное оборудование, чтобы добиваться аккуратных швов, ровных краёв и стабильного качества. При этом сохраняем главное — внимание к деталям, благодаря которому изделие выглядит завершённым и гармоничным.</p>
          <p>Сегодня мы создаём ковры, сервировочные салфетки и подставки из джута. Постепенно расширяем ассортимент и работаем над новыми изделиями для дома.</p>
          <p>Наше производство находится в Ульяновской области. Здесь мы продолжаем развивать дело, которое когда-то начиналось с небольшой школьной идеи.</p>
        </div>
        <h3>Наш стиль — уют без лишнего</h3>
        <div className="about-copy">
          <p>Мы хотим, чтобы изделия «Мэри Джут» легко становились частью вашего дома. Не спорили с интерьером, а дополняли его. Не привязывали к одному стилю, а давали возможность создавать собственные сочетания.</p>
          <p>Именно поэтому мы уделяем особое внимание форме.</p>
          <p>В нашем ассортименте вы найдёте круглые и овальные ковры разных размеров. Мы выбрали эти формы не случайно: мягкие линии помогают визуально смягчить пространство и красиво сочетаются с мебелью, текстилем и натуральными материалами.</p>
          <p>Наши изделия подходят для разных зон дома: спальни, гостиной, кухни или прихожей. А небольшие джутовые аксессуары помогают объединить детали интерьера и сделать сервировку стола более выразительной.</p>
          <p>Мы стараемся создавать вещи, которые не теряют актуальности с очередным изменением трендов. Ведь настоящий уют — это не про моду на один сезон, а про ощущение, которое остаётся с вами каждый день.</p>
        </div>
        <h3>Для нас каждый заказ — это доверие</h3>
        <div className="about-copy">
          <p>Когда мы только начинали, каждый покупатель был для нас особенным событием. Мы радовались каждому сообщению, каждому отзыву и каждому вопросу о наших изделиях.</p>
          <p>С ростом производства это отношение не изменилось.</p>
          <p>Нам важно, чтобы вам было легко выбрать подходящий размер, понять особенности изделия и разобраться в уходе за ним. Поэтому мы готовы помочь с выбором и ответить на вопросы до и после покупки.</p>
          <p>Мы понимаем, что вы выбираете не просто ковёр или аксессуар. Вы выбираете вещь, которой предстоит стать частью вашего пространства, ваших привычек и повседневных моментов.</p>
          <p>И нам хочется, чтобы покупка «Мэри Джут» приносила радость не только в день получения заказа, но и спустя долгое время.</p>
        </div>
        <h3>Сегодня мы только начинаем</h3>
        <div className="about-copy">
          <p>Иногда мы вспоминаем тот самый школьный конкурс и с удивлением думаем о том, как далеко нас привела одна идея.</p>
          <p>Впереди ещё много планов: новые формы, новые изделия, развитие производства и новые возможности для тех, кто выбирает наш бренд. Мы хотим расти, сохраняя то, с чего всё началось: искренний интерес к своему делу, любовь к натуральным материалам и желание создавать красивые вещи для дома.</p>
          <p>Для нас «Мэри Джут» — это больше, чем производство. Это история о том, как идея двух девушек превратилась в дело жизни. И нам очень приятно, что теперь частью этой истории становитесь вы.</p>
          <p>Спасибо, что выбираете нас и впускаете наши изделия в свой дом.</p>
          <p>С теплом,<br />Алёна и Стася — основательницы «Мэри Джут»</p>
        </div>
        <h3>Найдите свою деталь уюта</h3>
        <div className="about-copy">
          <p>Выбирайте джутовые ковры, салфетки и аксессуары, которые помогут сделать ваш дом ещё уютнее.</p>
          <p>Посмотрите каталог «Мэри Джут» и найдите изделие, которое станет частью вашей истории дома.</p>
        </div>
        <div className="about-actions">
          <Button render={<Link href="/catalog" />}>Смотреть каталог <ArrowRight /></Button>
        </div>
      </article>
      <section className="shell about-preview">
        <SectionTitle link="/portfolio">Из портфолио</SectionTitle>
        <div className="about-preview-grid">
          {preview.map(photo => (
            <Link href="/portfolio" key={photo.src} className="about-preview-card">
              <Image src={photo.src} alt={photo.alt} fill sizes="16vw" unoptimized loading="eager" />
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}

export function PortfolioPage() {
  const [open, setOpen] = useState<number | null>(null);
  const photo = open === null ? null : portfolioPhotos[open];
  useEffect(() => {
    document.body.style.overflow = photo ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [photo]);
  return (
    <Page>
      <section className="page-hero about-hero"><Image src="/images/about/home.jpg" alt="" fill priority unoptimized /><div className="hero-shade" /><div className="shell"><p>Главная / Портфолио</p><h1>Портфолио</h1><span>Живые кадры наших работ — без инфографики</span></div></section>
      <section className="shell portfolio-intro">
        <div>
          <p className="eyebrow">Наши работы</p>
          <h2>Коллаж изделий, которые уже живут в домах</h2>
        </div>
        <p>Ковры, салфетки, подставки и корзины с собственного производства. Открывайте кадр, чтобы рассмотреть фактуру.</p>
      </section>
      <section className="shell portfolio-collage">
        {portfolioPhotos.map((item, index) => (
          <button type="button" key={item.src} onClick={() => setOpen(index)} aria-label={item.alt}>
            <Image src={item.src} alt={item.alt} fill sizes="33vw" unoptimized loading="eager" />
          </button>
        ))}
      </section>
      {photo && (
        <div className="portfolio-lightbox" role="dialog" aria-modal="true" aria-label={photo.alt} onClick={() => setOpen(null)}>
          <button type="button" className="lightbox-close" onClick={() => setOpen(null)} aria-label="Закрыть"><X /></button>
          <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} unoptimized onClick={event => event.stopPropagation()} />
        </div>
      )}
    </Page>
  );
}

function InfoHero({ title, subtitle, image = "/images/hero-dining.png", imagePosition }: { title: string; subtitle: string; image?: string; imagePosition?: string }) {
  return <section className="page-hero info-hero"><Image src={image} alt="" fill priority style={imagePosition ? { objectPosition: imagePosition } : undefined} /><div className="hero-shade" /><div className="shell"><p>Главная / {title}</p><h1>{title}</h1><span>{subtitle}</span></div></section>;
}

export function DeliveryPage() {
  return (
    <Page>
      <InfoHero title="Доставка" subtitle="По Ульяновску привозим бесплатно, по России — до пункта выдачи или курьером" image="/images/about/home.jpg" imagePosition="center 58%" />
      <section className="shell info-layout delivery-page">
        <div className="info-main">
          <p className="eyebrow">Сразу по делу</p>
          <h2>Как довезём заказ</h2>
          <p>Готовую вещь отдаём в доставку за 1–3 рабочих дня. Ковёр по вашим меркам отшиваем 5–10 дней и только потом сдаём перевозчику. В пути по стране обычно от двух дней до недели: точнее скажем, когда появится трек.</p>
          <p>По городу Ульяновск привозим сами и бесплатно. Дальше — до пункта выдачи: Ozon от 350 ₽, СДЭК от 490 ₽. ПЭК и Деловые линии считаем по тарифу перевозчика. Курьера до двери называем отдельно, когда подтверждаем заказ: вес и город разные, одну цифру на всех не ставим. Забрать из мастерской можно самим — доставка тогда не нужна, и на заказ действует скидка 5%.</p>
          <p>На заказ от 15 000 ₽ даём скидку 10%. Весь заказ оплачивается один раз. <Link href="/payment">Как проходит оплата</Link>.</p>
          <div className="info-card-grid quad">
            <article><MapPin /><span><b>Ульяновск</b><small>По городу привозим сами</small></span><strong>Бесплатно</strong></article>
            <article><PackageCheck /><span><b>Ozon</b><small>До выбранного пункта выдачи</small></span><strong>от 350 ₽</strong></article>
            <article><Truck /><span><b>СДЭК</b><small>Пункт выдачи или курьер до двери</small></span><strong>от 490 ₽</strong></article>
            <article><Truck /><span><b>ПЭК</b><small>Пункт выдачи или до двери</small></span><strong>по тарифу</strong></article>
            <article><Truck /><span><b>Деловые линии</b><small>Пункт выдачи или до двери</small></span><strong>по тарифу</strong></article>
            <article><Leaf /><span><b>Самовывоз</b><small>Из мастерской, плюс скидка 5%</small></span><strong>Бесплатно</strong></article>
          </div>
          <div className="info-copy">
            <h3>Как проходит отправка</h3>
            <ol>
              <li><b>Выбираете получение</b><span>Город, пункт выдачи, курьер или самовывоз — отмечаете при заказе.</span></li>
              <li><b>Собираем заказ</b><span>Упаковываем изделие и передаём перевозчику.</span></li>
              <li><b>Присылаем трек</b><span>Когда отдадим перевозчику, номер уйдёт на почту или в сообщение.</span></li>
            </ol>
          </div>
        </div>
        <aside className="info-aside">
          <Clock3 />
          <h3>Сроки</h3>
          <p>Готовое изделие уходит за 1–3 рабочих дня. Индивидуальный заказ — 5–10 дней на пошив, дорога считается сверху.</p>
          <div><span>Центральный регион</span><b>2–5 дней</b></div>
          <div><span>Южные регионы</span><b>3–7 дней</b></div>
          <div><span>Остальная Россия</span><b>4–10 дней</b></div>
          <div><span>Дальние регионы</span><b>до оплаты</b></div>
          <div className="about-actions"><MessengerButtons /></div>
        </aside>
      </section>
      <section className="shell policy-prose">
        <article>
          <h2>Дальние адреса</h2>
          <p>Дальний Восток, Калининград и Крайний Север считаем отдельно. Сумму и ориентир по дням называем до оплаты, а не после того, как заказ уже собран.</p>
        </article>
        <article>
          <h2>Если шьём под вас</h2>
          <p>Срок 5–10 дней — это мастерская, не перевозчик. Отсчёт дороги начинается, когда вы посмотрите фото и напишете, что можно отправлять. <Link href="/custom">Условия индивидуального заказа</Link>.</p>
        </article>
      </section>
      <section className="shell delivery-note">
        <Leaf />
        <div>
          <h3>Скидки на заказ</h3>
          <p>10%, если сумма от 15 000 ₽. Ещё 5%, если забираете самовывозом. По Ульяновску доставка бесплатная в любом случае.</p>
        </div>
      </section>
    </Page>
  );
}

export function CustomPage() {
  return (
    <Page>
      <InfoHero title="Индивидуальное изготовление" subtitle="Ковёр по вашим размерам — для комнаты, зоны или в подарок" image="/images/interiors/03-oval-150.jpg" imagePosition="center 50%" />
      <section className="shell custom-intro">
        <div>
          <p className="eyebrow">На заказ</p>
          <h2>Нужен ковёр другого размера?</h2>
          <p>Изготовим джутовый ковёр по вашим размерам — для комнаты, конкретной зоны или в подарок. Подберём подходящий вариант, рассчитаем стоимость и приступим к работе только после вашего согласия.</p>
          <p>Вы заранее знаете стоимость и сроки изготовления.</p>
        </div>
        <ul className="custom-facts">
          <li><b>5–10 дней</b><span>Обычный срок изготовления после согласования заказа. Дорога до вас в эти дни не входит.</span></li>
          <li><b>Оплата</b><span>После согласования всех деталей. Если производство ещё не началось, предоплату можно вернуть.</span></li>
          <li><b>Фото готового ковра</b><span>Перед отправкой покажем результат и дождёмся вашего подтверждения.</span></li>
        </ul>
      </section>
      <section className="shell warranty-steps custom-steps">
        <div>
          <p className="eyebrow">Порядок</p>
          <h2>От калькулятора до коробки</h2>
        </div>
        <ol>
          <li><b>Считаете размер</b><span>Форма и размеры — в калькуляторе. Это ориентир, не счёт.</span></li>
          <li><b>Согласуем итог</b><span>Подбираем вариант и называем стоимость. К работе приступаем только после вашего согласия.</span></li>
          <li><b>Делаем и показываем</b><span>Изготавливаем ковёр и присылаем фото. Отправляем только когда вы подтвердите.</span></li>
        </ol>
      </section>
      <section className="shell returns-callout">
        <h2>Особые условия возврата</h2>
        <p>Ковры, изготовленные по индивидуальным размерам, имеют особые условия возврата. Если с изделием что-то не так или обнаружен производственный дефект, мы обязательно разберёмся в ситуации. Подробнее — на страницах <Link href="/delivery">«Доставка»</Link> и <Link href="/returns">«Возврат и обмен»</Link>.</p>
      </section>
      <section className="shell editorial-cta warranty-cta custom-cta">
        <h3>Посчитать свой размер</h3>
        <div className="about-actions">
          <Button render={<Link href="/calculator" />}>Рассчитать стоимость <ArrowRight /></Button>
          <MessengerButtons />
        </div>
      </section>
    </Page>
  );
}

export function PaymentPage() {
  return (
    <Page>
      <InfoHero title="Оплата" subtitle="Корзина, доставка и оплата онлайн" image="/images/about/home.jpg" imagePosition="center 58%" />
      <section className="shell payment-section">
        <div>
          <p className="eyebrow">Как это устроено</p>
          <h2>Выберите ковёр — остальное мы упростили</h2>
          <p>Добавьте понравившиеся изделия в корзину, выберите удобный способ доставки и оплатите заказ онлайн. Стоимость всех товаров рассчитывается автоматически и отображается до оплаты — никаких дополнительных расчётов и неожиданных платежей.</p>
          <p>Приятные условия для покупателей:</p>
          <ul className="payment-perks">
            <li>Бесплатная доставка по Ульяновску.</li>
            <li>Скидка 10% при заказе от 15 000 ₽.</li>
            <li>Дополнительная скидка 5% при самовывозе из мастерской.</li>
          </ul>
        </div>
        <div className="payment-grid">
          <article><ShoppingBag /><h3>Всё в одной корзине</h3><p>Соберите несколько изделий в одном заказе. Общая стоимость рассчитается автоматически.</p></article>
          <article><Truck /><h3>Удобная доставка</h3><p>Выберите подходящий вариант: пункт выдачи, курьерскую доставку или самовывоз из мастерской.</p></article>
          <article><CreditCard /><h3>Безопасная оплата</h3><p>Оплатите заказ банковской картой прямо на сайте через платёжный сервис. Данные карты не сохраняются в нашем магазине.</p></article>
        </div>
      </section>
      <section className="shell payment-steps">
        <h2>Покупка в четыре шага</h2>
        <div>
          {["Выберите понравившиеся изделия.", "Добавьте их в корзину и укажите способ доставки.", "Оплатите заказ онлайн.", "Мы подготовим заказ и отправим его вам."].map((text, i) => (
            <span key={text}><b>0{i + 1}</b>{text}</span>
          ))}
        </div>
      </section>
    </Page>
  );
}

export function ContactsPage() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  async function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "contact", data }) });
    setSending(false);
    setSent(response.ok);
  }
  return (
    <Page>
      <InfoHero title="Контакты" subtitle="Всегда готовы помочь с выбором и заказом" image="/images/about/home.jpg" imagePosition="center 58%" />
      <section className="shell contacts-layout">
        <div className="contact-details"><p className="eyebrow">Связаться с нами</p><h2>Давайте обсудим ваш будущий уют</h2><p>Расскажем об изделиях, поможем подобрать размер и рассчитаем индивидуальный заказ.</p><div className="about-actions"><MessengerButtons /></div><div><a href={PHONE_HREF}><span><MessageCircle /></span><b>{PHONE_DISPLAY}<small>пн–пт, 10:00–19:00 (МСК)</small></b></a><a href={CONTACT_MAILTO}><span><Mail /></span><b>{CONTACT_EMAIL}<small>Ответим в течение рабочего дня</small></b></a><p><span><MapPin /></span><b>г. Ульяновск, ул. Карла Либкнехта, д. 5<small>Россия</small></b></p></div><div className="contact-socials">{socialLinks.map(item => <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">{item.name}</a>)}</div></div>
        <form className="contact-form" onSubmit={submitContact}><span>Сообщение</span><h3>Ответим на ваш вопрос</h3><label>Ваше имя<Input name="name" required placeholder="Мария" /></label><label>Телефон<PhoneInput name="phone" required /></label><label>E-mail<Input name="email" type="email" placeholder="mail@example.ru" /></label><label>Сообщение<textarea name="message" required placeholder="Расскажите, чем мы можем помочь" /></label><label className="calc-check"><Checkbox defaultChecked />Согласен с политикой конфиденциальности</label><Button type="submit" disabled={sending || sent}>{sent ? "Сообщение отправлено" : sending ? "Отправляем..." : "Отправить сообщение"} <ArrowRight /></Button></form>
      </section>
    </Page>
  );
}
