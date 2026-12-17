"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ExternalLink, Heart, Minus, PackageCheck, Plus, ShoppingBag, Trash2, UserRound } from "lucide-react";
import { Header, Footer } from "@/components/site";
import { useShop, type Order } from "@/components/shop-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/phone-input";

const price = (value: number) => `${value.toLocaleString("ru-RU")} ₽`;

function ShopPage({ children }: { children: React.ReactNode }) {
  return <><Header /><main>{children}</main><Footer /></>;
}

function EmptyState({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: string; action: string }) {
  return <div className="shop-empty">{icon}<h2>{title}</h2><p>{text}</p><Button render={<Link href="/catalog" />}>{action} <ArrowRight /></Button></div>;
}

export function CartPage() {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useShop();
  return <ShopPage><section className="shell shop-heading"><p>Главная / Корзина</p><h1>Корзина</h1><span>{cart.length ? `${cart.length} позиции в заказе` : "Пока здесь пусто"}</span></section>
    <section className="shell cart-layout">
      {cart.length === 0 ? <EmptyState icon={<ShoppingBag />} title="Корзина пока пуста" text="Добавьте изделия, которые помогут создать уют в вашем доме." action="Перейти в каталог" /> : <>
        <div className="cart-list">{cart.map(item => <article key={item.id}><Image src={item.image} alt={item.name} width={150} height={150} /><div className="cart-item-copy"><h3>{item.name}</h3><p>{item.option || "Натуральный джут"}</p><button onClick={() => removeFromCart(item.id)}><Trash2 />Удалить</button></div><div className="counter"><button onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus /></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus /></button></div><strong>{price(item.price * item.quantity)}</strong></article>)}</div>
        <aside className="cart-summary"><h3>Ваш заказ</h3><div><span>Товары</span><b>{price(cartTotal)}</b></div><div><span>Доставка</span><b>Рассчитаем далее</b></div><label>Промокод<div><Input placeholder="Введите код" /><Button variant="outline">Применить</Button></div></label><div className="cart-total"><span>Итого</span><strong>{price(cartTotal)}</strong></div><Button render={<Link href="/checkout" />}>Оформить заказ <ArrowRight /></Button><p><PackageCheck />Корзина сохранится на этом устройстве</p></aside>
      </>}
    </section>
  </ShopPage>;
}

function usePaymentResult() {
  const [result, setResult] = useState("");
  useEffect(() => {
    setResult(new URLSearchParams(window.location.search).get("payment") || "");
  }, []);
  return result;
}

function paymentLabel(status: string) {
  if (status === "Оплачен" || status === "Оплачено") return "Оплачено";
  if (status === "Отмена") return "Отмена";
  return "Ожидает оплату";
}

function OrderPayment({ id, total }: { id: string; total: number }) {
  const [payUrl, setPayUrl] = useState("");
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    fetch(`/api/order-pay?id=${encodeURIComponent(id)}`)
      .then(response => response.json())
      .then(data => {
        if (typeof data?.payUrl === "string") setPayUrl(data.payUrl);
        if (data?.status === "Оплачен" || data?.status === "Оплачено") setPaid(true);
      })
      .catch(() => null);
  }, [id]);
  return (
    <div className="order-single-pay">
      <p>К оплате одной суммой</p>
      <strong>{price(total)}</strong>
      {paid ? <span>Заказ оплачен</span> : payUrl ? (
        <Button render={<a href={payUrl} />}>Оплатить заказ <ExternalLink /></Button>
      ) : (
        <span>Ссылку на оплату готовим. Если страница Ozon не открылась, обновите страницу.</span>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const { cart, cartTotal, createOrder, clearCart } = useShop();
  const [delivery, setDelivery] = useState("СДЭК");
  const [pickup, setPickup] = useState("СДЭК · ул. Гончарова, 23");
  const [order, setOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const paymentResult = usePaymentResult();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.length) return;
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const customer = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      email: String(data.get("email") || ""),
      company: String(data.get("company") || ""),
      comment: String(data.get("comment") || ""),
      delivery,
      pickupPoint: pickup,
    };
    const created = createOrder(customer);
    let payUrl = "";
    try {
      const response = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "order", order: created }) });
      const payload = await response.json();
      if (typeof payload?.payUrl === "string") payUrl = payload.payUrl;
    } catch {
      payUrl = "";
    }
    clearCart();
    if (payUrl.startsWith("https://checkout.ozon.ru/")) {
      window.location.assign(payUrl);
      return;
    }
    setOrder(created);
    setSubmitting(false);
  }

  if (order) {
    return (
      <ShopPage>
        <section className="shell shop-heading">
          <p>Оформление / Оплата</p>
          <h1>Заказ принят</h1>
          <span>Номер заказа: {order.id}</span>
        </section>
        <section className="shell order-pay">
          <div>
            <p className="eyebrow">Оплата</p>
            <h2>Одна сумма за весь заказ</h2>
            <p>Платите один раз на странице Ozon: картой или через СБП. Отдельной оплаты по каждому изделию нет.</p>
            {paymentResult === "failed" && <p>Оплата не прошла. Заказ сохранён — его можно оплатить ещё раз.</p>}
            <OrderPayment id={order.id} total={order.total} />
          </div>
          <aside>
            <h3>Итого</h3>
            <strong>{price(order.total)}</strong>
            <p>{order.customer.delivery}: {order.customer.pickupPoint}</p>
            <p>Заказ сохранится в личном кабинете, если закроете страницу.</p>
            <div>
              <Button render={<Link href="/account" />}>Личный кабинет</Button>
              <Button variant="outline" render={<Link href="/catalog" />}>Продолжить покупки</Button>
            </div>
          </aside>
        </section>
      </ShopPage>
    );
  }

  if (!cart.length) return <ShopPage><section className="shell cart-layout"><EmptyState icon={<ShoppingBag />} title="Нечего оформлять" text="Сначала добавьте хотя бы одно изделие в корзину." action="Перейти в каталог" /></section></ShopPage>;

  return <ShopPage><section className="shell shop-heading"><p>Корзина / Оформление</p><h1>Оформление заказа</h1><span>Остался один шаг</span></section>
    {paymentResult === "failed" && <p className="shell">Оплата не прошла. Заказ сохранён — его можно оплатить ещё раз.</p>}
    <form className="shell checkout-layout" onSubmit={submit}><div className="checkout-form">
      <section><b>01</b><div><h2>Получатель</h2><div className="checkout-fields"><label>Имя<Input name="name" required placeholder="Мария" /></label><label>Компания<Input name="company" placeholder="Необязательно" /></label><label>Телефон<PhoneInput name="phone" required /></label><label>E-mail<Input name="email" required type="email" placeholder="mail@example.ru" /></label></div></div></section>
      <section><b>02</b><div><h2>Способ доставки</h2><div className="delivery-options">{["СДЭК", "Ozon"].map(value => <button type="button" onClick={() => { setDelivery(value); setPickup(value === "СДЭК" ? "СДЭК · ул. Гончарова, 23" : "Ozon · ул. Радищева, 71"); }} className={delivery === value ? "selected" : ""} key={value}><i>{delivery === value && "✓"}</i><span><b>{value}</b><small>Доставка до пункта выдачи</small></span></button>)}</div><label className="pickup-field">Пункт выдачи<select value={pickup} onChange={event => setPickup(event.target.value)}>{delivery === "СДЭК" ? <><option>СДЭК · ул. Гончарова, 23</option><option>СДЭК · пр-т Нариманова, 64</option></> : <><option>Ozon · ул. Радищева, 71</option><option>Ozon · ул. Федерации, 11</option></>}</select></label></div></section>
      <section><b>03</b><div><h2>Комментарий</h2><textarea name="comment" placeholder="Пожелания к заказу или доставке" /></div></section>
    </div><aside className="cart-summary checkout-summary"><h3>Итого</h3>{cart.map(item => <div key={item.id}><span>{item.name}{item.option ? `, ${item.option}` : ""} × {item.quantity}</span><b>{price(item.price * item.quantity)}</b></div>)}<div className="cart-total"><span>К оплате</span><strong>{price(cartTotal)}</strong></div><Button type="submit" disabled={submitting}>{submitting ? "Открываем оплату..." : "Оформить заказ"} <ArrowRight /></Button><p>Дальше откроется страница Ozon. Сумма — как в итоге, одной оплатой.</p></aside></form>
  </ShopPage>;
}

export function FavoritesPage() {
  const { favorites, toggleFavorite, addToCart } = useShop();
  return <ShopPage><section className="shell shop-heading"><p>Главная / Избранное</p><h1>Избранное</h1><span>{favorites.length ? `${favorites.length} сохранённых изделий` : "Список пока пуст"}</span></section>
    <section className="shell favorites-page">{favorites.length === 0 ? <EmptyState icon={<Heart />} title="Сохраните то, что нравится" text="Нажмите на сердце в карточке товара — изделие останется здесь после перезагрузки." action="Смотреть каталог" /> : <div className="favorites-grid">{favorites.map(item => <article key={item.id}><div><Image src={item.image} alt={item.name} fill /><button onClick={() => toggleFavorite(item)}><Heart /></button></div><h3>{item.name}</h3><strong>{price(item.price)}</strong><Button onClick={() => addToCart(item)}>В корзину <ShoppingBag /></Button></article>)}</div>}</section>
  </ShopPage>;
}

export function AccountPage() {
  const { orders, favorites, updateOrderStatus } = useShop();
  const paymentResult = usePaymentResult();
  const orderKey = orders.map(order => order.id).join(",");
  const updateStatus = useRef(updateOrderStatus);
  updateStatus.current = updateOrderStatus;
  useEffect(() => {
    if (!orderKey) return;
    const ids = orderKey.split(",");
    fetch("/api/order-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) })
      .then(response => response.json())
      .then(data => {
        const statuses = data?.statuses;
        if (!statuses || typeof statuses !== "object") return;
        for (const id of ids) {
          const status = statuses[id];
          if (typeof status === "string" && status) updateStatus.current(id, status);
        }
      })
      .catch(() => null);
  }, [orderKey]);
  return <ShopPage>
    <section className="shell shop-heading"><p>Главная / Личный кабинет</p><h1>Личный кабинет</h1><span>Ваши заказы и сохранённые изделия</span></section>
    {paymentResult === "success" && <section className="shell"><div className="payment-thanks"><span>✓</span><div><h2>Спасибо за заказ</h2><p>Оплата прошла. Мы получили заказ и напишем, когда передадим его в доставку.</p></div></div></section>}
    {paymentResult === "failed" && <section className="shell"><div className="payment-thanks failed"><span>!</span><div><h2>Оплата не прошла</h2><p>Деньги не списались. Заказ сохранён — его можно оплатить ещё раз.</p></div></div></section>}
    <section className="shell account-layout"><aside><UserRound /><h3>Гость</h3><p>История сохраняется на этом устройстве</p><Link href="/favorites"><Heart />Избранное <b>{favorites.length}</b></Link><Link href="/cart"><ShoppingBag />Корзина</Link></aside><div className="order-history"><h2>История заказов</h2>{orders.length === 0 ? <div className="history-empty"><PackageCheck /><h3>Заказов пока нет</h3><p>После оформления они появятся здесь.</p><Button render={<Link href="/catalog" />}>Перейти в каталог</Button></div> : orders.map(order => { const label = paymentLabel(order.status); return <article key={order.id}><div><span><b>{order.id}</b><small>{new Date(order.createdAt).toLocaleDateString("ru-RU")}</small></span><i className={label === "Оплачено" ? "is-paid" : label === "Отмена" ? "is-cancel" : "is-wait"}>{label}</i><strong>{price(order.total)}</strong></div><p>{order.items.map(item => `${item.name}${item.option ? `, ${item.option}` : ""} × ${item.quantity}`).join(", ")}</p><small>{order.customer.delivery}: {order.customer.pickupPoint}</small><OrderPayment id={order.id} total={order.total} /></article>; })}</div></section>
  </ShopPage>;
}
