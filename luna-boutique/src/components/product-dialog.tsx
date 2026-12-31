"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { Overlay } from "@/components/overlay";
import { formatNumber } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductDialog({ product, favorite, onClose, onFavorite, onAdd }: {
  product: Product;
  favorite: boolean;
  onClose: () => void;
  onFavorite: () => void;
  onAdd: (product: Product, size: string, color: string, quantity: number) => Promise<boolean>;
}) {
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : "");
  const [color, setColor] = useState(product.colors[0].hex);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [guide, setGuide] = useState(false);

  async function add() {
    if (!size) { setSizeError(true); return; }
    setBusy(true);
    try { await onAdd(product, size, color, quantity); } finally { setBusy(false); }
  }

  return <Overlay title={product.name} onClose={onClose} className="product-dialog">
    <div className="product-dialog-image">
      <Image src={product.image} alt={product.name} fill sizes="(max-width: 700px) 100vw, 450px" priority />
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <span className="product-image-caption">LUNA · EVERYDAY ESSENTIALS</span>
    </div>
    <div className="product-dialog-content">
      <div className="eyebrow">با دقت برای تو انتخاب شده</div>
      <h2>{product.name}</h2>
      <p className="english-name" dir="ltr">{product.englishName}</p>
      <div className="detail-price"><strong>{formatNumber(product.price)} <small>تومان</small></strong>{product.originalPrice && <del>{formatNumber(product.originalPrice)}</del>}</div>
      <p className="stock-note"><span />{product.stock > 0 ? "موجود و آمادهٔ ارسال" : "ناموجود"}</p>
      <p className="product-description">{product.description}</p>
      <div className="selection-label">رنگ: <strong>{product.colors.find((item) => item.hex === color)?.name}</strong></div>
      <div className="detail-swatches">{product.colors.map((item) => <button key={item.hex} className={`detail-swatch ${color === item.hex ? "selected" : ""}`} style={{ backgroundColor: item.hex }} onClick={() => setColor(item.hex)} aria-label={`رنگ ${item.name}`} aria-pressed={color === item.hex}>{color === item.hex && <Icon name="check" size={15} />}</button>)}</div>
      <div className="size-label"><span>انتخاب سایز</span><button className="text-button" onClick={() => setGuide(!guide)} aria-expanded={guide}><Icon name="ruler" size={16} />راهنمای سایز</button></div>
      {guide && <div className="size-guide"><p>اندازه‌ها به سانتی‌متر هستند. برای فرم آزادتر، یک سایز بزرگ‌تر انتخاب کن.</p><table><thead><tr><th>سایز</th><th>دور سینه</th><th>دور کمر</th><th>دور باسن</th></tr></thead><tbody><tr><td>S / 36</td><td>۸۶–۹۰</td><td>۶۶–۷۰</td><td>۹۲–۹۶</td></tr><tr><td>M / 38</td><td>۹۰–۹۴</td><td>۷۰–۷۴</td><td>۹۶–۱۰۰</td></tr><tr><td>L / 40</td><td>۹۴–۹۸</td><td>۷۴–۷۸</td><td>۱۰۰–۱۰۴</td></tr><tr><td>XL / 42</td><td>۹۸–۱۰۴</td><td>۷۸–۸۴</td><td>۱۰۴–۱۱۰</td></tr></tbody></table></div>}
      <div className={`size-options ${sizeError ? "has-error" : ""}`}>
        {product.sizes.map((item) => <button key={item} className={size === item ? "selected" : ""} onClick={() => { setSize(item); setSizeError(false); }} aria-pressed={size === item}>{item}</button>)}
      </div>
      {sizeError && <p className="field-error" role="alert">لطفاً سایز دلخواهت را انتخاب کن.</p>}
      <div className="add-to-cart-row"><div className="quantity-control"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label="کاهش تعداد"><Icon name="minus" size={15} /></button><span>{formatNumber(quantity)}</span><button onClick={() => setQuantity(Math.min(10, product.stock, quantity + 1))} disabled={quantity >= Math.min(10, product.stock)} aria-label="افزایش تعداد"><Icon name="plus" size={15} /></button></div><button className="button button-primary" onClick={add} disabled={busy || product.stock < 1}>{busy ? <Icon name="loader" className="spin" size={20} /> : <Icon name="bag" size={19} />}{busy ? "در حال افزودن..." : "افزودن به سبد خرید"}</button><button className={`icon-button favorite-detail ${favorite ? "is-favorite" : ""}`} onClick={onFavorite} aria-label={favorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"} aria-pressed={favorite}><Icon name="heart" /></button></div>
      <div className="detail-promises"><span><Icon name="truck" size={18} />ارسال طی ۲ تا ۵ روز کاری</span><span><Icon name="rotate" size={17} />۷ روز فرصت تعویض</span></div>
      <details className="care-details"><summary>جنس و نگهداری<Icon name="plus" size={17} /></summary><p>{product.material}<br />شست‌وشو با آب سرد و شوینده ملایم، بدون سفیدکننده. برای ماندگاری بیشتر، در سایه خشک و با دمای کم اتو شود.</p></details>
    </div>
  </Overlay>;
}
