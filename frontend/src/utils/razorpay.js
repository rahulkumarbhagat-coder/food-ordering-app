// Razorpay's checkout script is only needed on the checkout page, so it is
// loaded on demand instead of slowing down every visit to the home page.
let pending

export const loadRazorpay = () => {
  if (typeof window.Razorpay === 'function') return Promise.resolve(true)
  if (!pending) {
    pending = new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onload = () => resolve(true)
      script.onerror = () => {
        pending = undefined
        script.remove()
        resolve(false)
      }
      document.body.appendChild(script)
    })
  }
  return pending
}
