import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/Auth'
import { CartProvider } from './context/Cart'
import Layout from './components/Layout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import { Account, Login, Orders } from './pages/Account'
import {
  BusinessEnquiry, Contact, FAQ, OurFarms, OurGaushala, OurManufacturing, OurStory,
  PrivacyPolicy, QualityTrust, ReturnsPolicy, ShippingPolicy, Terms,
} from './pages/Info'
import { AdminEnquiries, AdminLayout, AdminOrders, AdminProducts, ProductEditor } from './pages/admin/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="products" element={<Products />} />
              <Route path="collections/:category" element={<Products />} />
              <Route path="products/:slug" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="login" element={<Login />} />
              <Route path="account" element={<Account />} />
              <Route path="account/orders" element={<Orders />} />
              <Route path="our-farms" element={<OurFarms />} />
              <Route path="our-gaushala" element={<OurGaushala />} />
              <Route path="our-manufacturing" element={<OurManufacturing />} />
              <Route path="quality-and-trust" element={<QualityTrust />} />
              <Route path="our-story" element={<OurStory />} />
              <Route path="contact" element={<Contact />} />
              <Route path="faq" element={<FAQ />} />
              <Route path="business-enquiry" element={<BusinessEnquiry />} />
              <Route path="shipping-policy" element={<ShippingPolicy />} />
              <Route path="returns-and-refunds" element={<ReturnsPolicy />} />
              <Route path="privacy-policy" element={<PrivacyPolicy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminProducts />} />
                <Route path="products/:id" element={<ProductEditor />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="enquiries" element={<AdminEnquiries />} />
              </Route>
              <Route path="*" element={<div className="container-x py-24 text-center"><h1 className="text-5xl">Page not found</h1></div>} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
