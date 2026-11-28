// BidVelocity Marketplace - User Account & Authentication Store
// Secure password hashing using Node.js crypto (scrypt), session token generation,
// and private user storage for Watchlist, Notifications, and Escrow balances.

const crypto = require('crypto');

class UserStore {
  constructor() {
    this.users = new Map(); // id -> user
    this.tokens = new Map(); // token -> userId
    this.seedDefaultUsers();
  }

  // Hash password using crypto scrypt with random salt
  hashPassword(password, salt = null) {
    const userSalt = salt || crypto.randomBytes(16).toString('hex');
    const derivedKey = crypto.scryptSync(password, userSalt, 64);
    return `${userSalt}:${derivedKey.toString('hex')}`;
  }

  // Verify password against stored salt:hash
  verifyPassword(password, storedHash) {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, key] = storedHash.split(':');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(Buffer.from(key, 'hex'), derivedKey);
  }

  // Generate secure session token
  generateToken(userId) {
    const token = `bv_${crypto.randomBytes(24).toString('hex')}`;
    this.tokens.set(token, userId);
    return token;
  }

  // Seed default demonstration users
  seedDefaultUsers() {
    const defaultAccounts = [
      {
        id: 'usr_alice_101',
        name: 'Alice Johnson',
        email: 'alice@bidvelocity.com',
        password: 'password123',
        role: 'buyer',
        paddle: '#101',
        balance: 250000,
        watchlist: ['LOT-LAPTOP', 'LOT-IPHONE'],
        notifications: [
          {
            id: 'notif_init_1',
            type: 'WELCOME',
            title: 'Welcome to BidVelocity!',
            message: 'Your buyer account is verified with Paddle #101. Real-time bidding is enabled.',
            timestamp: Date.now() - 3600000,
            read: false
          }
        ]
      },
      {
        id: 'usr_bob_102',
        name: 'Bob Martinez',
        email: 'bob@bidvelocity.com',
        password: 'password123',
        role: 'buyer',
        paddle: '#102',
        balance: 300000,
        watchlist: ['LOT-LAPTOP', 'LOT-SHOES'],
        notifications: [
          {
            id: 'notif_init_2',
            type: 'WELCOME',
            title: 'Welcome to BidVelocity!',
            message: 'Your buyer account is verified with Paddle #102. Real-time bidding is enabled.',
            timestamp: Date.now() - 3600000,
            read: false
          }
        ]
      },
      {
        id: 'usr_seller_tech',
        name: 'TechWorld Retailer',
        email: 'seller@techworld.com',
        password: 'password123',
        role: 'seller',
        paddle: 'SELLER #10',
        balance: 850000,
        watchlist: [],
        notifications: [
          {
            id: 'notif_init_3',
            type: 'SELLER',
            title: 'Seller Dashboard Active',
            message: 'Your catalog lots are published to the floor. Monitor bids in real-time.',
            timestamp: Date.now() - 3600000,
            read: true
          }
        ]
      },
      {
        id: 'usr_buyer_jd',
        name: 'John Doe',
        email: 'john.doe@bidvelocity.com',
        password: 'password123',
        role: 'buyer',
        paddle: '#4419',
        balance: 150000,
        watchlist: ['LOT-LAPTOP'],
        notifications: []
      }
    ];

    defaultAccounts.forEach(acc => {
      const passwordHash = this.hashPassword(acc.password);
      this.users.set(acc.id, {
        id: acc.id,
        name: acc.name,
        email: acc.email.toLowerCase(),
        passwordHash,
        role: acc.role,
        paddle: acc.paddle,
        balance: acc.balance,
        watchlist: acc.watchlist || [],
        notifications: acc.notifications || [],
        createdAt: Date.now()
      });
    });
  }

  // Register new user
  register({ name, email, password, role = 'buyer' }) {
    if (!name || !email || !password) {
      throw new Error('Name, email, and password are required.');
    }
    const cleanEmail = email.trim().toLowerCase();
    
    // Check if email already registered
    for (const u of this.users.values()) {
      if (u.email === cleanEmail) {
        throw new Error('An account with this email already exists.');
      }
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const userId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const randomPaddleNum = Math.floor(100 + Math.random() * 900);
    const paddle = role === 'seller' ? `SELLER #${Math.floor(10 + Math.random() * 90)}` : `#${randomPaddleNum}`;
    const passwordHash = this.hashPassword(password);

    const newUser = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: role === 'seller' ? 'seller' : 'buyer',
      paddle,
      balance: role === 'seller' ? 500000 : 200000, // Starting test balance
      watchlist: [],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          type: 'WELCOME',
          title: `Welcome, ${name.trim()}!`,
          message: `Your account is registered as ${role.toUpperCase()} with Paddle ${paddle}. Welcome to BidVelocity Marketplace!`,
          timestamp: Date.now(),
          read: false
        }
      ],
      createdAt: Date.now()
    };

    this.users.set(userId, newUser);
    const token = this.generateToken(userId);

    return {
      token,
      user: this.getPublicUser(newUser)
    };
  }

  // Login user
  login({ emailOrName, password }) {
    if (!emailOrName || !password) {
      throw new Error('Email and password are required.');
    }
    const clean = emailOrName.trim().toLowerCase();

    let foundUser = null;
    for (const u of this.users.values()) {
      if (u.email === clean || u.name.toLowerCase() === clean) {
        foundUser = u;
        break;
      }
    }

    if (!foundUser) {
      throw new Error('Invalid email or password.');
    }

    const isValid = this.verifyPassword(password, foundUser.passwordHash);
    if (!isValid) {
      throw new Error('Invalid email or password.');
    }

    const token = this.generateToken(foundUser.id);
    return {
      token,
      user: this.getPublicUser(foundUser)
    };
  }

  // Invalidate session
  logout(token) {
    if (token) {
      this.tokens.delete(token);
    }
    return true;
  }

  // Get user by token
  getUserByToken(token) {
    if (!token) return null;
    const userId = this.tokens.get(token);
    if (!userId) return null;
    const user = this.users.get(userId);
    return user ? this.getPublicUser(user) : null;
  }

  // Get raw user object for internal mutations
  getRawUser(userId) {
    return this.users.get(userId) || null;
  }

  // Toggle watchlist
  toggleWatchlist(userId, auctionId) {
    const user = this.users.get(userId);
    if (!user) return [];
    if (!user.watchlist) user.watchlist = [];

    const index = user.watchlist.indexOf(auctionId);
    if (index > -1) {
      user.watchlist.splice(index, 1);
    } else {
      user.watchlist.push(auctionId);
    }
    return user.watchlist;
  }

  // Add private notification
  addNotification(userId, notification) {
    const user = this.users.get(userId);
    if (!user) return;
    if (!user.notifications) user.notifications = [];
    user.notifications.unshift({
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      read: false,
      ...notification
    });
    // Keep max 40 notifications
    if (user.notifications.length > 40) {
      user.notifications = user.notifications.slice(0, 40);
    }
  }

  // Mark notifications read
  markNotificationsRead(userId) {
    const user = this.users.get(userId);
    if (user && user.notifications) {
      user.notifications.forEach(n => { n.read = true; });
    }
    return true;
  }

  // Safe user representation (omit password hash)
  getPublicUser(user) {
    const { passwordHash, ...safe } = user;
    const initials = safe.name
      ? safe.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
      : 'BV';
    return {
      ...safe,
      initials,
      authenticated: true
    };
  }
}

const userStore = new UserStore();
module.exports = { userStore, UserStore };
