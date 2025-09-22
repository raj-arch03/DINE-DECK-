import React, { useState, useMemo } from 'react';
import { MenuCategory, MenuItem, MENU_CATEGORIES } from '../types';
import { CategoryFilter } from './CategoryFilter';
import { MenuItemCard } from './MenuItemCard';
import { CartButton } from './CartButton';
import { CartDrawer } from './CartDrawer';
import { useCart } from '../hooks/useCart';
import menuData from '../data/menu.json';
import toast from 'react-hot-toast';

interface MenuPageProps {
  tableNumber: number;
  onProceedToCheckout: () => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({ tableNumber, onProceedToCheckout }) => {
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'all'>('all');
  const [menuItems] = useState<MenuItem[]>(menuData.menuItems as MenuItem[]);
  
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    getTotalPrice,
    getTotalItems
  } = useCart();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: menuItems.length
    };
    MENU_CATEGORIES.forEach(category => {
      counts[category.id] = menuItems.filter(item => item.category === category.id).length;
    });
    return counts;
  }, [menuItems]);

  const filteredItems = activeCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  const handleIncrement = (item: MenuItem) => {
    addToCart(item);
    toast.success(`${item.name} Added to your Thali!`, {
      icon: '🍽️',
      duration: 2000,
    });
  };

  const handleDecrement = (item: MenuItem) => {
    const cartItem = cartItems.find(ci => ci.id === item.id);
    if (cartItem) {
      if (cartItem.quantity > 1) {
        updateQuantity(item.id, cartItem.quantity - 1);
      } else {
        removeFromCart(item.id);
        toast.error(`${item.name} Removed from your Thali.`, {
          icon: '🗑️',
          duration: 2000,
        });
      }
    }
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Your Thali is empty! Add some items first.');
      return;
    }
    setIsCartOpen(false);
    onProceedToCheckout();
  };
  return (
    <div 
      className="min-h-screen bg-[#0a0d1f]"
      style={{
        backgroundImage: `
          radial-gradient(circle at top left, rgba(255, 193, 7, 0.05), transparent 40%),
          radial-gradient(circle at bottom right, rgba(255, 193, 7, 0.05), transparent 40%),
          url("data:image/svg+xml,%3csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='%23FFC107' fill-opacity='0.06'%3e%3cpath d='M50 25 C 25 25 25 65 50 65 C 75 65 75 45 50 25 Z M50 30 C 69 30 69 60 50 60 C 31 60 31 30 50 30' /%3e%3cpath d='M5 5 C -20 5 -20 45 5 45 C 30 45 30 25 5 5 Z M5 10 C 24 10 24 40 5 40 C -14 40 -14 10 5 10' /%3e%3cpath d='M95 55 C 70 55 70 95 95 95 C 120 95 120 75 95 55 Z M95 60 C 114 60 114 90 95 90 C 76 90 76 60 95 60' /%3e%3ccircle cx='20' cy='80' r='3'/%3e%3ccircle cx='80' cy='20' r='3'/%3e%3ccircle cx='80' cy='80' r='2'/%3e%3ccircle cx='20' cy='20' r='2'/%3e%3cg fill-opacity='0.07'%3e%3cpath d='M50 10 C 65 5 75 15 70 25 C 65 35 55 30 50 20 C 45 10 40 5 50 10 Z' /%3e%3cpath d='M15 75 L25 60 L35 75 Z' transform='rotate(10 25 67.5)' /%3e%3cpath d='M80 60 C 90 60 95 50 90 45 C 85 40 80 45 80 50 Z' transform='rotate(-15 85 50)' /%3e%3cpath d='M90 45 C 92 42 95 40 93 38 Z' transform='rotate(-15 85 50)' /%3e%3c/g%3e%3c/g%3e%3c/svg%3e")
      `
      }}>
      {/* Header */}
      <header className="bg-slate-900/70 backdrop-blur-lg border-b border-amber-500/20 sticky top-0 z-30">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">DineDeck</h1>
              <p className="text-amber-100/70 text-sm">Table {tableNumber}</p>
            </div>
          </div>
        </div>
      </header>

      <CategoryFilter
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        categoryCounts={categoryCounts}
      />

      {/* Menu Items */}
      <main className="px-4 py-6 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {filteredItems.map((item) => {
            const cartItem = cartItems.find(ci => ci.id === item.id);
            const quantityInCart = cartItem ? cartItem.quantity : 0;
            return (
              <MenuItemCard
                key={item.id}
                item={item}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                quantityInCart={quantityInCart}
              />
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-blue-200 text-lg">No items found in this category</p>
          </div>
        )}
      </main>

      <CartButton
        itemCount={getTotalItems()}
        onClick={() => setIsCartOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        totalPrice={getTotalPrice()}
        onProceedToCheckout={handleProceedToCheckout}
      />
    </div>
  );
};