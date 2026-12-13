import logo from './logo.png'
import app_store from './app_store.png'
import play_store from './play_store.png'

import menu_1 from './menu_1.png'
import menu_2 from './menu_2.png'
import menu_3 from './menu_3.png'
import menu_4 from './menu_4.png'
import menu_5 from './menu_5.png'
import menu_6 from './menu_6.png'
import menu_7 from './menu_7.png'
import menu_8 from './menu_8.png'

// `logo` is only used as the image inside the Razorpay checkout window;
// everywhere else the wordmark is rendered by <Logo />.
export const assets = {
    logo,
    app_store,
    play_store,
}

// Category names must match the `category` values stored on each food item.
export const menu_list = [
    { menu_name: "Salad", menu_image: menu_1 },
    { menu_name: "Rolls", menu_image: menu_2 },
    { menu_name: "Deserts", menu_image: menu_3 },
    { menu_name: "Sandwich", menu_image: menu_4 },
    { menu_name: "Cake", menu_image: menu_5 },
    { menu_name: "Pure Veg", menu_image: menu_6 },
    { menu_name: "Pasta", menu_image: menu_7 },
    { menu_name: "Noodles", menu_image: menu_8 },
]
