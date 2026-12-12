"use client"

import { useCart } from "../cart"
import { DishOrbit, type OrbitDish } from "./dish-orbit"

/** The dish orbit at the top of the home page; its card puts the showing meal in the basket. */
export function HomeHero({ dishes }: { dishes: OrbitDish[] }) {
  const { add, canOrder, open } = useCart()
  return (
    <DishOrbit
      dishes={dishes}
      onAdd={(dish) => {
        if (!canOrder) return { ok: false, message: "Booking opens on Monday. You can look at the menu now." }
        add({ id: Number(dish.id), name: dish.label, price: dish.price, photo: dish.photo })
        window.setTimeout(open, 450)
        return { ok: true }
      }}
    />
  )
}
