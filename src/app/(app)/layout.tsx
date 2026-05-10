import Link from "next/link"
import { ShoppingCart, Package, LayoutList, Settings } from "lucide-react"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Main Content Area */}
      <main className="pb-16">
        {children}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="tab-bar">
        <Link href="/shop" className="tab-item hover:text-green-600 focus:text-green-600">
          <ShoppingCart className="w-6 h-6" />
          <span>Shop</span>
        </Link>
        <Link href="/pantry" className="tab-item hover:text-green-600 focus:text-green-600">
          <Package className="w-6 h-6" />
          <span>Pantry</span>
        </Link>
        <Link href="/item-management" className="tab-item hover:text-green-600 focus:text-green-600">
          <LayoutList className="w-6 h-6" />
          <span>Items</span>
        </Link>
        <Link href="/settings" className="tab-item hover:text-green-600 focus:text-green-600">
          <Settings className="w-6 h-6" />
          <span>Settings</span>
        </Link>
      </nav>
    </div>
  )
}
