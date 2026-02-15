import { Hono } from 'hono'
import Payjp from 'payjp'
import { renderer } from './renderer'

const app = new Hono<{ Bindings: CloudflareBindings }>()

app.use(renderer)

app.post('/create-subscription', async (c) => {
  const { token_id } = await c.req.json<{ token_id: string }>()
  const payjp = Payjp(c.env.PAYJP_TEST_SECRET_API_KEY)
  const customer = await payjp.customers.create({
    email: 'test@example.com',
    card: token_id,
  })
  const subscription = await payjp.subscriptions.create({
    customer: customer.id,
    plan: c.env.PAYJP_PRICE_ID,
  })
  return c.json(subscription)
})

app.get('/', (c) => {
  return c.render(
    <>
      <h1>Hello Pay.jp Subscription!</h1>

      <form id="payment-form">
        <div id="v2-demo" class="payjs-outer">
        </div>
        <button type="submit">トークン作成</button>
      </form>
      <div id="subscription-result"></div>
      <script dangerouslySetInnerHTML={{ __html: `

const payjp = window.Payjp("${c.env.PAYJP_TEST_PUBLISHABLE_API_KEY}");
const elements = payjp.elements();
const cardElement = elements.create("card");
cardElement.mount("#v2-demo");

const form = document.getElementById("payment-form");
form.addEventListener("submit", async function(event) {
  event.preventDefault();
  const token = await payjp.createToken(cardElement);
  const response = await fetch("/create-subscription", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token_id: token.id }),
  });
  const data = await response.json();
  const resultEl = document.getElementById("subscription-result");
  if (response.ok) {
    resultEl.textContent = JSON.stringify(data, null, 2);
  } else {
    resultEl.textContent = "Error: " + (data?.message || response.status);
  }
});
` }} />
    </>
  )
})

export default app
