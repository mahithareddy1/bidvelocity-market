// Curated catalog matching exact BidVelocity Marketplace design
// Items: Gaming Laptop (₹10,000), Nike Air Shoes (₹5,000), iPhone 15 (₹25,000)

const INITIAL_AUCTIONS = [
  {
    id: 'LOT-LAPTOP',
    lotNumber: '001',
    title: 'Gaming Laptop',
    subtitle: 'High Performance Laptop with RTX Graphics',
    category: 'Electronics',
    startingPrice: 10000,
    currentPrice: 11500,
    reservePrice: 11000,
    isReserveMet: true,
    minIncrement: 500,
    timeRemaining: 512, // 08m 32s
    hours: 0,
    minutes: 8,
    seconds: 32,
    status: 'ACTIVE',
    badge: 'Live',
    highestBidder: { id: 'usr_buyer_c', name: 'Buyer_C', paddle: '#301' },
    totalBids: 3,
    watchers: 84,
    seller: 'TechWorld Retailer',
    description: 'High performance gaming laptop with RTX graphics, 16GB RAM, 1TB NVMe SSD, 144Hz high refresh display, ultra-cooling chamber.',
    sequenceNumber: 103,
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1000&q=80'
    ],
    bidHistory: [
      { sequence: 101, amount: 10500, bidderId: 'usr_buyer_a', bidderName: 'Buyer_A', timeAgo: '10s ago', timestamp: Date.now() - 10000 },
      { sequence: 102, amount: 11000, bidderId: 'usr_buyer_b', bidderName: 'Buyer_B', timeAgo: '6s ago', timestamp: Date.now() - 6000 },
      { sequence: 103, amount: 11500, bidderId: 'usr_buyer_c', bidderName: 'Buyer_C', timeAgo: '2s ago', timestamp: Date.now() - 2000 }
    ],
    activityData: [
      { time: '10s ago', price: 8000 },
      { time: '8s ago', price: 9500 },
      { time: '6s ago', price: 10500 },
      { time: '4s ago', price: 11000 },
      { time: '2s ago', price: 11500 }
    ]
  },
  {
    id: 'LOT-SHOES',
    lotNumber: '002',
    title: 'Nike Air Shoes',
    subtitle: 'Limited Edition Athletic Sneakers',
    category: 'Fashion',
    startingPrice: 5000,
    currentPrice: 5000,
    reservePrice: 6000,
    isReserveMet: false,
    minIncrement: 250,
    timeRemaining: 735, // 12m 15s
    hours: 0,
    minutes: 12,
    seconds: 15,
    status: 'ACTIVE',
    badge: 'Live',
    highestBidder: { id: 'usr_seller_init', name: 'Reserve Price' },
    totalBids: 0,
    watchers: 42,
    seller: 'SneakerVault',
    description: 'Iconic athletic cushioning sneakers with premium breathable mesh and shock-absorber sole.',
    sequenceNumber: 10,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=80'
    ],
    bidHistory: [],
    activityData: [
      { time: 'Start', price: 5000 }
    ]
  },
  {
    id: 'LOT-IPHONE',
    lotNumber: '003',
    title: 'iPhone 15',
    subtitle: '128GB Blue Titanium Display',
    category: 'Smartphones',
    startingPrice: 25000,
    currentPrice: 25000,
    reservePrice: 28000,
    isReserveMet: false,
    minIncrement: 1000,
    timeRemaining: 1100, // 18m 20s
    hours: 0,
    minutes: 18,
    seconds: 20,
    status: 'ACTIVE',
    badge: 'Ending Soon',
    highestBidder: { id: 'usr_seller_init', name: 'Reserve Price' },
    totalBids: 0,
    watchers: 129,
    seller: 'Apex Mobiles',
    description: 'Dynamic Island, 48MP Main Camera, USB-C, Super Retina XDR display, A16 Bionic chip.',
    sequenceNumber: 20,
    imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80'
    ],
    bidHistory: [],
    activityData: [
      { time: 'Start', price: 25000 }
    ]
  }
];

module.exports = { INITIAL_AUCTIONS };
