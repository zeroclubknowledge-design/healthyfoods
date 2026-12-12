import type { ReactNode } from "react"
import { getUser } from "@/features/storefront/lib/data/user"
import AccountNav from "@/features/storefront/modules/account/components/account-nav"
import { AccountPrivacy } from "@/features/storefront/modules/account/components/account-privacy"
import { PageHero } from "@/features/storefront/orbit/Pages"

export const metadata = { title: "Account", description: "Your orders, details and saved addresses." }

export default async function AccountLayout({ dashboard, login }: { dashboard?: ReactNode; login?: ReactNode }) {
  const user = await getUser()
  // Signed out: the sign-in / create-account screen stands on its own, with no page title above it.
  if (!user) return <div className="o-acct-login" data-testid="account-page">{login}</div>
  return (
    <div className="o-checkout o-acct" data-testid="account-page">
      <PageHero thin="Your" heavy="Account" lede={`Signed in as ${user.email}`} />
      <div className="o-shell" style={{ paddingBottom: "4rem" }}>
        <div className="o-acct-grid">
          <AccountNav user={user} />
          <div className="storefront-card o-acct-panel">{dashboard}<AccountPrivacy /></div>
        </div>
      </div>
    </div>
  )
}
