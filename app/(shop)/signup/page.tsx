import { redirect } from "next/navigation"

export default function SignUp() {
  redirect("/account?view=signup")
}
