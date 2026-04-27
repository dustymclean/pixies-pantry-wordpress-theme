const CART_KEY = 'pixies_cart_v1';
const API_BASE = window.PIXIES_API_BASE || 'https://checkout.pixiespantryshop.com';
function getCart(){return JSON.parse(localStorage.getItem(CART_KEY)||'[]')}
function setCart(cart){localStorage.setItem(CART_KEY,JSON.stringify(cart));renderCart()}
function addToCart(item){const cart=getCart();const existing=cart.find(x=>x.sku===item.sku);if(existing) existing.quantity += item.quantity||1; else cart.push({...item,quantity:item.quantity||1});setCart(cart)}
function removeFromCart(sku){setCart(getCart().filter(x=>x.sku!==sku))}
function money(cents){return '$'+(cents/100).toFixed(2)}
function total(){return getCart().reduce((s,i)=>s+(i.price*i.quantity),0)}
function renderCart(){const el=document.getElementById('cartDrawer');if(!el)return;const cart=getCart();const lines=cart.map(i=>`<div class="cart-line"><span>${i.quantity} × ${i.name}</span><button onclick="removeFromCart('${i.sku}')">Remove</button></div>`).join('');el.innerHTML=`<strong>Secure Checkout</strong><div class="cart-items">${lines||'<p>No items yet.</p>'}</div><div class="cart-line"><strong>Total</strong><strong>${money(total())}</strong></div><a class="btn blue" href="checkout.html" style="width:100%;margin-top:12px">Checkout</a>`}
async function startCheckout(){const form=document.getElementById('checkoutForm');const cart=getCart();if(!cart.length){alert('Your cart is empty.');return}const payload={customer:{name:form.name.value,email:form.email.value,phone:form.phone.value,discord:form.discord.value,address:form.address.value,preferred_payment:form.payment.value},cart};const btn=document.getElementById('payBtn');btn.disabled=true;btn.textContent='Opening secure checkout...';try{// Use Stripe.js for secure checkout
const stripe = Stripe(window.STRIPE_PUBLIC_KEY);
const session = await stripe.redirectToCheckout({
  lineItems: cart.map(item => ({
    price_data: {
      currency: 'usd',
      product_data: { name: item.name },
      unit_amount: Math.round(item.price * 100),
    },
    quantity: item.quantity || 1,
  })),
  mode: 'payment',
  successUrl: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
  cancelUrl: `${window.location.origin}/cart`,
});

if (session.error) {
  alert(session.error.message);
  btn.disabled = false;
  btn.textContent = 'Continue to Secure Payment';
}const data=await res.json();if(!res.ok) throw new Error(data.error||'Checkout failed');window.location.href=data.url}catch(e){alert(e.message);btn.disabled=false;btn.textContent='Continue to Secure Payment'}}
document.addEventListener('DOMContentLoaded',()=>{renderCart();document.querySelectorAll('[data-add]').forEach(btn=>btn.addEventListener('click',()=>addToCart(JSON.parse(btn.dataset.add))));const form=document.getElementById('checkoutForm');if(form)form.addEventListener('submit',e=>{e.preventDefault();startCheckout()});if(location.pathname.includes('success')){localStorage.removeItem(CART_KEY)}});
