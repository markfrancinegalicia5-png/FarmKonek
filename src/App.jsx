import { useMemo, useState } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  CircleHelp,
  Eye,
  EyeOff,
  Heart,
  Leaf,
  LogOut,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Share2,
  ShoppingBasket,
  Sprout,
  Store,
  Tractor,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import './App.css'

const initialPosts = [
  {
    id: 'post-1',
    author: 'Lina Reyes',
    farm: 'Reyes Family Farm',
    location: 'Benguet',
    initials: 'LR',
    color: 'coral',
    time: '18 min ago',
    topic: 'Growing tips',
    text: 'Our tomatoes are finally blushing! The secret this season was giving each plant a little more breathing room and checking the soil before watering. What’s one small thing that made a big difference in your garden?',
    crop: '🍅',
    image: '/tomato.jpg',
    cropLabel: 'Tomato harvest',
    likes: 24,
    liked: false,
    comments: [
      { author: 'Miguel Santos', text: 'That extra spacing helped our plot too. Beautiful harvest!' },
    ],
  },
  {
    id: 'post-2',
    author: 'Paolo Dela Cruz',
    farm: 'Green Valley Farm',
    location: 'La Trinidad',
    initials: 'PD',
    color: 'sage',
    time: '1 hr ago',
    topic: 'Farm life',
    text: 'Morning harvest is done and the lettuce is headed to the community market. There’s nothing like a cool mountain morning and a full basket. See you there, neighbors 🌿',
    crop: '🥬',
    image: '/lettuce.jpg',
    cropLabel: 'Fresh lettuce',
    likes: 18,
    liked: false,
    comments: [],
  },
  {
    id: 'post-3',
    author: 'Ana Villanueva',
    farm: 'Hilltop Organics',
    location: 'Atok',
    initials: 'AV',
    color: 'plum',
    time: '3 hrs ago',
    topic: 'Community',
    text: 'We’re swapping seeds at the barangay hall this Saturday at 9 AM. Bring what you can, take what you need, and let’s keep good varieties growing in our community. Everyone is welcome!',
    crop: '🌱',
    cropLabel: 'Seed swap this Saturday',
    likes: 32,
    liked: false,
    comments: [
      { author: 'Miguel Santos', text: 'I’ll bring some squash seeds!' },
      { author: 'Lina Reyes', text: 'Count me in. I have extra tomato seeds to share.' },
    ],
  },
]

const products = [
  { id: 'tomatoes', name: 'Vine-ripened tomatoes', farm: 'Reyes Family Farm · Benguet', price: 65, unit: 'kg', crop: '🍅', image: '/tomato.jpg', color: 'coral', tag: 'Just picked' },
  { id: 'lettuce', name: 'Crisp romaine lettuce', farm: 'Green Valley Farm · La Trinidad', price: 85, unit: 'piece', crop: '🥬', image: '/lettuce.jpg', color: 'sage', tag: 'Fresh harvest' },
  { id: 'eggplant', name: 'Fresh purple eggplant', farm: 'Dela Cruz Farm · Nueva Ecija', price: 90, unit: 'kg', crop: '🍆', image: '/eggplant.jpg', color: 'plum', tag: 'Organic pick' },
  { id: 'squash', name: 'Golden squash', farm: 'Sikat Farm · Batangas', price: 45, unit: 'kg', crop: '🎃', image: '/pumpkin.jpg', color: 'gold', tag: 'In season' },
]

const startingNotifications = [
  { id: 1, title: 'Paolo Dela Cruz liked your post', detail: '“A little planning, a lot of freshness...”', time: '12 min ago', icon: 'like', unread: true },
  { id: 2, title: 'Lina Reyes commented on your post', detail: '“That extra spacing helped our plot too.”', time: '38 min ago', icon: 'comment', unread: true },
  { id: 3, title: 'Ana Villanueva invited you to a seed swap', detail: 'Saturday · 9:00 AM · Barangay Hall', time: 'Yesterday', icon: 'event', unread: false },
]

const topics = [
  { name: 'Growing tips', count: '128 posts', color: 'sage' },
  { name: 'Farm life', count: '86 posts', color: 'gold' },
  { name: 'Community', count: '54 posts', color: 'plum' },
  { name: 'Market updates', count: '31 posts', color: 'coral' },
]

function Avatar({ initials, color = 'sage', size = 'normal' }) {
  return <span className={`avatar avatar-${color} avatar-${size}`}>{initials}</span>
}

function initialsFor(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'FK'
}

function displayNameFromEmail(email) {
  const localPart = email.split('@')[0].replace(/[._-]+/g, ' ')
  return localPart.split(/\s+/).filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join(' ') || 'FarmKonek member'
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUserName, setCurrentUserName] = useState('Miguel Santos')
  const [userRole, setUserRole] = useState('buyer')
  const [activePage, setActivePage] = useState('Overview')
  const [posts, setPosts] = useState(initialPosts)
  const [following, setFollowing] = useState(['Lina Reyes', 'Paolo Dela Cruz'])
  const [notifications, setNotifications] = useState(startingNotifications)
  const [selectedTopic, setSelectedTopic] = useState('For you')
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const [commentDrafts, setCommentDrafts] = useState({})
  const [openComments, setOpenComments] = useState({})
  const [cart, setCart] = useState({})
  const [toast, setToast] = useState('')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [editingPost, setEditingPost] = useState(null)

  const unreadCount = notifications.filter((notification) => notification.unread).length
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0)
  const currentUserInitials = initialsFor(currentUserName)
  const userRoleLabel = userRole === 'farmer' ? 'Local farmer' : 'Community buyer'
  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return posts.filter((post) => {
      const matchesTopic = selectedTopic === 'For you'
        || (selectedTopic === 'Following' ? following.includes(post.author) : post.topic === selectedTopic)
      const matchesSearch = !query || `${post.author} ${post.farm} ${post.location} ${post.topic} ${post.text}`.toLowerCase().includes(query)
      return matchesTopic && matchesSearch
    })
  }, [following, posts, search, selectedTopic])

  function toggleFollow(name) {
    setFollowing((current) => current.includes(name)
      ? current.filter((person) => person !== name)
      : [...current, name])
  }

  function navigate(page) {
    setActivePage(page)
    setMobileMenuOpen(false)
    setProfileMenuOpen(false)
    if (page === 'Notifications') {
      setNotifications((current) => current.map((notification) => ({ ...notification, unread: false })))
    }
  }

  function showToast(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  function signIn({ name, role }) {
    setCurrentUserName(name)
    setUserRole(role)
    setIsLoggedIn(true)
    setActivePage('Overview')
  }

  function signOut() {
    setIsLoggedIn(false)
    setProfileMenuOpen(false)
  }

  function publishPost(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    const newPost = {
      id: `post-${Date.now()}`,
      author: currentUserName,
      farm: userRole === 'farmer' ? `${currentUserName}'s Farm` : 'Santos Family Plot',
      location: 'Quezon City',
      initials: currentUserInitials,
      color: 'green',
      time: 'Just now',
      topic: 'Farm life',
      text,
      crop: '🌾',
      cropLabel: 'Shared with the community',
      likes: 0,
      liked: false,
      comments: [],
    }
    setPosts((current) => [newPost, ...current])
    setDraft('')
    setComposerOpen(false)
    setSelectedTopic('For you')
    showToast('Your story is now in the community feed.')
  }

  function toggleLike(postId) {
    setPosts((current) => current.map((post) => {
      if (post.id !== postId) return post
      return { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
    }))
  }

  function addComment(event, post) {
    event.preventDefault()
    const text = (commentDrafts[post.id] || '').trim()
    if (!text) return
    setPosts((current) => current.map((item) => item.id === post.id
      ? { ...item, comments: [...item.comments, { author: currentUserName, text }] }
      : item))
    setCommentDrafts((current) => ({ ...current, [post.id]: '' }))
    setNotifications((current) => [
      { id: Date.now(), title: `Your comment was added to ${post.author}’s post`, detail: text, time: 'Just now', icon: 'comment', unread: true },
      ...current,
    ])
  }

  function sharePost(post) {
    const shareUrl = `${window.location.origin}/community/${post.id}`
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(
        () => showToast('Post link copied to clipboard.'),
        () => showToast('Share this post with your FarmKonek community.'),
      )
    } else {
      showToast('Share this post with your FarmKonek community.')
    }
  }

  function addToCart(product) {
    setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }))
    showToast(`${product.name} added to your basket.`)
  }

  function removePost(postId) {
    setPosts((current) => current.filter((post) => post.id !== postId))
    setEditingPost(null)
    showToast('Post removed from the demo feed.')
  }

  function saveEdit(event, postId) {
    event.preventDefault()
    const text = new FormData(event.currentTarget).get('post-text').toString().trim()
    if (!text) return
    setPosts((current) => current.map((post) => post.id === postId ? { ...post, text } : post))
    setEditingPost(null)
    showToast('Your post has been updated.')
  }

  const navItems = [
    { label: 'Overview', icon: Sprout },
    { label: 'Marketplace', icon: Store },
    { label: 'Community', icon: UsersRound },
    { label: 'My orders', icon: ShoppingBasket },
  ]

  if (!isLoggedIn) return <LoginPage onLogin={signIn} />

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => navigate('Overview')} aria-label="FarmKonek home">
          <span className="brand-mark"><Leaf size={17} /></span>
          <span>FarmKonek</span>
        </button>
        <span className="brand-tagline">Smarter harvests. Fairer futures.</span>
        <nav className={`top-nav ${mobileMenuOpen ? 'top-nav-open' : ''}`} aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} type="button" className={`nav-link ${activePage === label ? 'active' : ''}`} onClick={() => navigate(label)}>
              <Icon size={16} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <label className="search-box">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search produce, farms..." aria-label="Search FarmKonek" />
          </label>
          <button className="icon-button notification-button" type="button" onClick={() => navigate('Notifications')} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}>
            <Bell size={18} />
            {unreadCount > 0 && <span className="notification-dot">{unreadCount}</span>}
          </button>
          <button className="icon-button cart-button" type="button" onClick={() => navigate('Marketplace')} aria-label={`Shopping basket, ${cartCount} items`}>
            <ShoppingBasket size={18} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
          <div className="profile-menu-wrap">
            <button className="profile-trigger" type="button" onClick={() => setProfileMenuOpen((open) => !open)} aria-expanded={profileMenuOpen}>
              <Avatar initials={currentUserInitials} color="green" size="small" />
              <span className="profile-trigger-copy"><strong>{currentUserName}</strong><small>{userRoleLabel}</small></span>
              <ChevronDown size={14} />
            </button>
            {profileMenuOpen && (
              <div className="profile-dropdown">
                <button type="button" onClick={() => navigate('Profile')}><UserRound size={15} /> My profile</button>
                <button type="button" onClick={() => navigate('Creator studio')}><Tractor size={15} /> Creator studio</button>
                <button type="button" onClick={() => navigate('Help')}><CircleHelp size={15} /> Help center</button>
                <button type="button" onClick={signOut}><LogOut size={15} /> Sign out</button>
              </div>
            )}
          </div>
          <button className="icon-button mobile-menu-button" type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle navigation">
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <main className="page-wrap">
        {activePage === 'Community' && (
          <CommunityPage
            posts={filteredPosts}
            totalPosts={posts.length}
            selectedTopic={selectedTopic}
            setSelectedTopic={setSelectedTopic}
            draft={draft}
            setDraft={setDraft}
            composerOpen={composerOpen}
            setComposerOpen={setComposerOpen}
            openComments={openComments}
            setOpenComments={setOpenComments}
            commentDrafts={commentDrafts}
            setCommentDrafts={setCommentDrafts}
            toggleLike={toggleLike}
            addComment={addComment}
            sharePost={sharePost}
            showToast={showToast}
            navigate={navigate}
            search={search}
            following={following}
            toggleFollow={toggleFollow}
            currentUserName={currentUserName}
            currentUserInitials={currentUserInitials}
            userRoleLabel={userRoleLabel}
            onPublish={publishPost}
          />
        )}
        {activePage === 'Overview' && <OverviewPage navigate={navigate} posts={posts} products={products} addToCart={addToCart} />}
        {activePage === 'Marketplace' && <MarketplacePage products={products} cart={cart} addToCart={addToCart} />}
        {activePage === 'My orders' && <OrdersPage cart={cart} products={products} navigate={navigate} />}
        {activePage === 'Notifications' && <NotificationsPage notifications={notifications} navigate={navigate} />}
        {activePage === 'Profile' && <ProfilePage posts={posts.filter((post) => post.author === currentUserName)} navigate={navigate} followingCount={following.length} userName={currentUserName} initials={currentUserInitials} roleLabel={userRoleLabel} />}
        {activePage === 'Creator studio' && (
          <CreatorStudioPage
            posts={posts}
            editingPost={editingPost}
            setEditingPost={setEditingPost}
            saveEdit={saveEdit}
            removePost={removePost}
            navigate={navigate}
          />
        )}
        {activePage === 'Help' && <HelpPage navigate={navigate} />}
      </main>

      <footer className="site-footer">
        <span><Leaf size={14} /> FarmKonek</span>
        <span>Better food. Stronger farming communities.</span>
        <button type="button" onClick={() => navigate('Help')}>Community guidelines</button>
      </footer>
      {toast && <div className="toast" role="status"><Check size={16} />{toast}</div>}
    </div>
  )
}

function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [notice, setNotice] = useState('')

  function submit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email')).trim()
    const enteredName = String(formData.get('name') || '').trim()
    onLogin({ name: enteredName || displayNameFromEmail(email), role })
  }

  return (
    <div className="auth-shell">
      <header className="auth-header">
        <a className="auth-brand" href="#home" aria-label="FarmKonek home">
          <span className="brand-mark"><Leaf size={17} /></span>
          <span>FarmKonek</span>
        </a>
        <span className="auth-tagline">Smarter harvests. Fairer futures.</span>
        <div className="auth-header-join">
          <span>New to FarmKonek?</span>
          <button type="button" onClick={() => { setMode('signup'); setNotice('') }}>Join the community <ArrowRight size={13} /></button>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-visual">
          <span className="auth-visual-badge">Growing better, together</span>
          <div className="auth-visual-copy">
            <h1>Good harvests.<br />Better connections.</h1>
            <p>Connecting local farms to your table with smarter planning and prices that are fair for everyone.</p>
            <blockquote>“Now I know what to grow, when to harvest, and what my hard work is worth.”</blockquote>
            <small>Rina Reyes · Vegetable farmer, Benguet</small>
          </div>
        </section>

        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-form-wrap">
            <p className="eyebrow">{mode === 'login' ? 'Fresh from the field' : 'Grow with us'}</p>
            <h2 id="auth-title">{mode === 'login' ? 'Welcome back.' : 'Join FarmKonek.'}</h2>
            <p className="auth-subtitle">{mode === 'login' ? 'Your next fresh connection starts here.' : 'Create your free community profile.'}</p>

            <div className="role-switch" role="group" aria-label="Choose your account type">
              <button className={role === 'buyer' ? 'selected' : ''} type="button" onClick={() => setRole('buyer')}>I’m a buyer</button>
              <button className={role === 'farmer' ? 'selected' : ''} type="button" onClick={() => setRole('farmer')}>I’m a farmer</button>
            </div>

            <form className="auth-form" onSubmit={submit}>
              {mode === 'signup' && (
                <label className="auth-field">
                  <span>Full name</span>
                  <input name="name" autoComplete="name" placeholder="Your name" required />
                </label>
              )}
              <label className="auth-field">
                <span>Email address</span>
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              </label>
              <label className="auth-field">
                <span>Password</span>
                <span className="password-input">
                  <input name="password" aria-label="Password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="Enter your password" minLength={6} required />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </span>
              </label>
              {mode === 'login' && (
                <div className="auth-options">
                  <label className="remember-option"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label>
                  <button type="button" onClick={() => setNotice('Password reset is not connected in this demo.')}>Forgot password?</button>
                </div>
              )}
              <button className="button button-primary auth-submit" type="submit">{mode === 'login' ? 'Log in' : 'Create account'} <ArrowRight size={15} /></button>
            </form>

            <div className="auth-divider"><span>or continue with</span></div>
            <button className="google-button" type="button" onClick={() => setNotice('Google sign-in is not connected in this demo.')}>
              <span className="google-mark">G</span> Continue with Google
            </button>
            <p className="auth-switch">
              {mode === 'login' ? 'Don’t have an account?' : 'Already part of the community?'}
              <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setNotice('') }}>{mode === 'login' ? 'Sign up free' : 'Log in'}</button>
            </p>
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <p className="auth-demo-note">Preview only: your email and password are not verified, stored, or sent to a server.</p>
            <p className="auth-legal">By continuing, you agree to our <button type="button" onClick={() => setNotice('Terms of Service will be available when the production service is connected.')}>Terms of Service</button> and <button type="button" onClick={() => setNotice('Privacy Policy will be available when the production service is connected.')}>Privacy Policy</button>.</p>
          </div>
        </section>
      </main>
    </div>
  )
}

function CommunityPage({
  posts, totalPosts, selectedTopic, setSelectedTopic, draft, setDraft, composerOpen, setComposerOpen,
  openComments, setOpenComments, commentDrafts, setCommentDrafts, toggleLike, addComment, sharePost,
  showToast, navigate, search, following, toggleFollow, currentUserName, currentUserInitials, userRoleLabel, onPublish,
}) {
  return (
    <>
      <section className="community-hero">
        <div>
          <p className="eyebrow">Good things grow together</p>
          <h1>Farmers’ stories,<br /><span>shared in one place.</span></h1>
          <p className="hero-copy">Ideas from the field, friendly advice, and the people who make every harvest matter.</p>
          <button className="button button-light" type="button" onClick={() => { setComposerOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
            <Plus size={16} /> Share your story
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-caption">From our fields, to your feed.</span>
        </div>
      </section>

      <div className="community-layout">
        <aside className="left-rail">
          <section className="panel profile-card">
            <div className="profile-cover"></div>
            <Avatar initials={currentUserInitials} color="green" size="large" />
            <h2>{currentUserName}</h2>
            <p className="muted">{userRoleLabel} · Quezon City</p>
            <div className="profile-stats">
              <div><strong>{following.length}</strong><span>Following</span></div>
              <div><strong>{totalPosts}</strong><span>Stories</span></div>
              <div><strong>8</strong><span>Neighbors</span></div>
            </div>
            <button className="text-button profile-link" type="button" onClick={() => navigate('Profile')}>View your profile <ArrowRight size={14} /></button>
          </section>
          <section className="panel topic-panel">
            <div className="panel-heading"><h2>Explore topics</h2><button className="text-button" type="button" onClick={() => setSelectedTopic('For you')}>All</button></div>
            <div className="topic-list">
              {topics.map((topic) => (
                <button key={topic.name} type="button" className={`topic-row ${selectedTopic === topic.name ? 'topic-selected' : ''}`} onClick={() => setSelectedTopic(topic.name)}>
                  <span className={`topic-dot dot-${topic.color}`}></span>
                  <span className="topic-label"><strong>{topic.name}</strong><small>{topic.count}</small></span>
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>
          </section>
          <section className="panel values-panel">
            <span className="values-icon"><Sprout size={18} /></span>
            <div><strong>Good neighbors grow here.</strong><p>Share what you know. Lift each other up.</p></div>
          </section>
        </aside>

        <section className="feed-column">
          <div className="section-title-row">
            <div><p className="eyebrow">The FarmKonek community</p><h2>Community feed</h2></div>
            <button className="button button-outline desktop-compose" type="button" onClick={() => setComposerOpen((open) => !open)}><Plus size={16} /> Create post</button>
          </div>
          <div className="feed-tabs" role="tablist" aria-label="Feed filter">
            {['For you', 'Following', 'Growing tips', 'Farm life'].map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={selectedTopic === tab} className={selectedTopic === tab ? 'feed-tab active' : 'feed-tab'} onClick={() => setSelectedTopic(tab)}>{tab}</button>
            ))}
            <button className="sort-button" type="button" onClick={() => setSelectedTopic('For you')}><ArrowDownUp size={14} /> Recent</button>
          </div>

          {composerOpen && (
            <form className="panel composer" onSubmit={onPublish}>
              <div className="composer-head"><Avatar initials={currentUserInitials} color="green" /><div><strong>Share with your community</strong><small>What’s growing on your farm?</small></div><button className="icon-button" type="button" onClick={() => setComposerOpen(false)} aria-label="Close post composer"><X size={18} /></button></div>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={700} placeholder="Share a harvest update, a helpful tip, or a question for your neighbors..." aria-label="Write your post" />
              <div className="composer-actions"><span>{draft.length}/700 · Keep it kind and helpful</span><button className="button button-primary" type="submit" disabled={!draft.trim()}><Send size={15} /> Publish story</button></div>
            </form>
          )}

          {search && <p className="search-result-label">Showing results for <strong>“{search}”</strong></p>}
          <div className="post-list">
            {posts.length > 0 ? posts.map((post) => (
              <article className="panel post-card" key={post.id}>
                <div className="post-head">
                  <Avatar initials={post.initials} color={post.color} />
                  <div className="post-author"><strong>{post.author}</strong><span>{post.farm} · {post.location}</span><small>{post.time} <span className="meta-dot">·</span> <span className="topic-chip">{post.topic}</span></small></div>
                  <button className="icon-button more-button" type="button" aria-label="More post options" onClick={() => post.author === currentUserName ? navigate('Creator studio') : showToast('Community reporting tools will be connected when moderation is enabled.')}><MoreHorizontal size={19} /></button>
                </div>
                <p className="post-copy">{post.text}</p>
                <div className={`post-art post-art-${post.color}`} role="img" aria-label={post.cropLabel}>
                  {post.image
                    ? <img className="post-art-photo" src={post.image} alt="" />
                    : <span className="post-art-crop">{post.crop}</span>}
                  <span className="post-art-label"><strong>{post.cropLabel}</strong><small>Shared by {post.farm}</small></span>
                </div>
                <div className="post-stats"><span><span className="like-pile"><Heart size={12} fill="currentColor" /></span>{post.likes} neighbors</span><button type="button" onClick={() => setOpenComments((current) => ({ ...current, [post.id]: !current[post.id] }))}>{post.comments.length} comments</button></div>
                <div className="post-actions">
                  <button className={post.liked ? 'post-action liked' : 'post-action'} type="button" onClick={() => toggleLike(post.id)}><Heart size={17} fill={post.liked ? 'currentColor' : 'none'} /> Like</button>
                  <button className="post-action" type="button" onClick={() => setOpenComments((current) => ({ ...current, [post.id]: !current[post.id] }))}><MessageCircle size={17} /> Comment</button>
                  <button className="post-action" type="button" onClick={() => sharePost(post)}><Share2 size={17} /> Share</button>
                  <button className="post-action save-action" type="button" onClick={() => showToast('Story saved to your reading list.')}><Bookmark size={16} /> Save</button>
                </div>
                {openComments[post.id] && (
                  <div className="comments-area">
                    {post.comments.map((comment, index) => (
                      <div className="comment-row" key={`${post.id}-${index}`}><Avatar initials={initialsFor(comment.author)} color={comment.author === currentUserName ? 'green' : 'sage'} size="small" /><p><strong>{comment.author}</strong>{comment.text}</p></div>
                    ))}
                    <form className="comment-form" onSubmit={(event) => addComment(event, post)}>
                      <Avatar initials={currentUserInitials} color="green" size="small" />
                      <input value={commentDrafts[post.id] || ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))} placeholder="Add a thoughtful comment..." aria-label={`Comment on ${post.author}'s post`} />
                      <button type="submit" aria-label="Send comment" disabled={!(commentDrafts[post.id] || '').trim()}><Send size={16} /></button>
                    </form>
                  </div>
                )}
              </article>
            )) : (
              <div className="panel empty-state"><span className="empty-icon"><Search size={22} /></span><h3>No stories found</h3><p>Try another topic or search term to find a neighbor’s post.</p><button className="button button-outline" type="button" onClick={() => { setSelectedTopic('For you'); }}>Show all stories</button></div>
            )}
          </div>
        </section>

        <aside className="right-rail">
          <section className="panel neighbors-panel">
            <div className="panel-heading"><div><p className="eyebrow">Your network</p><h2>People to know</h2></div><button className="text-button" type="button" onClick={() => showToast('You’re all caught up on suggested neighbors.')}>See all</button></div>
            {[
              { initials: 'LR', name: 'Lina Reyes', detail: 'Vegetable farmer · Benguet', color: 'coral' },
              { initials: 'PD', name: 'Paolo Dela Cruz', detail: 'Green Valley Farm · La Trinidad', color: 'sage' },
              { initials: 'AV', name: 'Ana Villanueva', detail: 'Organic grower · Atok', color: 'plum' },
            ].map((person) => (
                <div className="neighbor-row" key={person.name}><Avatar initials={person.initials} color={person.color} size="small" /><span><strong>{person.name}</strong><small>{person.detail}</small></span><button className={`follow-button ${following.includes(person.name) ? 'is-following' : ''}`} type="button" onClick={() => toggleFollow(person.name)}>{following.includes(person.name) ? 'Following' : 'Follow'}</button></div>
            ))}
          </section>
          <section className="market-note">
            <span className="market-note-icon"><ShoppingBasket size={17} /></span>
            <p className="eyebrow">Fresh from the farm</p><h3>Good food starts with good connections.</h3>
            <p>Meet the growers behind your next basket.</p>
            <button type="button" onClick={() => navigate('Marketplace')}>Visit marketplace <ArrowRight size={14} /></button>
            <div className="market-note-art" aria-hidden="true">🥕 🥬 🍅</div>
          </section>
          <section className="panel community-guidelines"><div className="guideline-mark"><Leaf size={16} /></div><div><strong>A kinder corner of the internet</strong><p>Be generous with advice. Give credit. Keep the community welcoming for everyone.</p><button className="text-button" type="button" onClick={() => navigate('Help')}>Community guidelines <ArrowRight size={13} /></button></div></section>
        </aside>
      </div>
    </>
  )
}

function OverviewPage({ navigate, posts, products, addToCart }) {
  return (
    <>
      <section className="overview-banner">
        <div><p className="eyebrow">Local roots. Better harvests.</p><h1>Fresh from the farm.<br /><span>Fair from the start.</span></h1><p>Shop seasonal produce at farmer-first prices, or connect with the people who grow it.</p><div className="banner-actions"><button className="button button-primary" type="button" onClick={() => navigate('Marketplace')}>Explore marketplace <ArrowRight size={15} /></button><button className="button button-outline" type="button" onClick={() => navigate('Community')}>Meet the community</button></div></div>
        <div className="overview-illustration" aria-hidden="true"></div>
      </section>
      <div className="overview-content">
        <div className="section-title-row"><div><p className="eyebrow">Picked for your table</p><h2>The freshest picks, just for you</h2></div><button className="text-button" type="button" onClick={() => navigate('Marketplace')}>Browse all <ArrowRight size={14} /></button></div>
        <div className="product-grid">
          {products.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} onAdd={() => addToCart(product)} compact />)}
        </div>
        <section className="community-promo"><div><span className="promo-icon"><UsersRound size={18} /></span><div><strong>Good things grow when shared.</strong><p>Meet local growers, swap ideas, and celebrate the work behind every harvest.</p></div></div><button className="button button-primary" type="button" onClick={() => navigate('Community')}>Join the community <ArrowRight size={15} /></button><span className="promo-leaves">🌿</span></section>
        <div className="section-title-row"><div><p className="eyebrow">From your neighbors</p><h2>Stories from the field</h2></div><button className="text-button" type="button" onClick={() => navigate('Community')}>See all {posts.length} stories <ArrowRight size={14} /></button></div>
        <div className="story-grid">{posts.slice(0, 2).map((post) => <button className="story-card panel" key={post.id} type="button" onClick={() => navigate('Community')}>{post.image ? <img className="story-photo" src={post.image} alt="" /> : <span className={`story-emoji story-${post.color}`}>{post.crop}</span>}<span><strong>{post.author}</strong><small>{post.topic} · {post.time}</small><span className="story-text">{post.text}</span></span><ArrowRight size={15} /></button>)}</div>
      </div>
    </>
  )
}

function ProductCard({ product, onAdd, compact = false }) {
  return (
    <article className={`product-card panel ${compact ? 'product-compact' : ''}`}>
      <div className={`product-image product-image-${product.color}`}><span className="product-tag">{product.tag}</span>{product.image ? <img className="product-photo" src={product.image} alt={product.name} /> : <span className="product-emoji">{product.crop}</span>}</div>
      <div className="product-info"><small>{product.farm}</small><h3>{product.name}</h3><div className="product-price"><strong>₱{product.price}</strong><span>/{product.unit}</span><small>Within AI-recommended fair range</small></div><button className="button button-primary add-product" type="button" onClick={onAdd}><Plus size={15} /> Add to basket</button></div>
    </article>
  )
}

function MarketplacePage({ products, cart, addToCart }) {
  return (
    <>
      <section className="marketplace-banner"><div><p className="eyebrow">Local roots. Better harvests.</p><h1>Fresh from the farm.<br /><span>Fair from the start.</span></h1><p>Shop seasonal produce at AI-guided fair prices. More for you. Better for farmers.</p></div><div className="marketplace-banner-art" aria-hidden="true"></div></section>
      <div className="marketplace-heading"><div><p className="eyebrow">Picked by local growers</p><h2>The freshest picks, just for you</h2><p>Grown by local farmers. Priced with purpose.</p></div><span className="delivery-chip">Deliver to: <strong>Quezon City</strong> <ChevronDown size={14} /></span></div>
      <div className="category-row"><div className="category-pills"><button className="category-pill selected" type="button">All produce</button><button className="category-pill" type="button">Vegetables</button><button className="category-pill" type="button">Fruits</button><button className="category-pill" type="button">Grains & rice</button><button className="category-pill" type="button">Organic</button></div><button className="sort-select" type="button"><ArrowDownUp size={14} /> Sort: Recommended <ChevronDown size={14} /></button></div>
      <div className="product-grid marketplace-products">{products.map((product) => <ProductCard key={product.id} product={product} onAdd={() => addToCart(product)} />)}</div>
      <div className="cart-summary panel"><div><ShoppingBasket size={18} /><span><strong>Your basket</strong><small>{Object.values(cart).reduce((total, quantity) => total + quantity, 0)} fresh picks · Direct from local farms</small></span></div><strong>₱{products.reduce((sum, product) => sum + product.price * (cart[product.id] || 0), 0).toFixed(2)}</strong></div>
      <div className="fair-price-strip"><span>Fair prices, real impact.</span><span>AI-guided pricing</span><span>Direct from local farms</span><span>Harvest-to-door freshness</span></div>
    </>
  )
}

function OrdersPage({ cart, products, navigate }) {
  const basketProducts = products.filter((product) => cart[product.id])
  return (
    <div className="orders-page">
      <div className="orders-heading"><div><p className="eyebrow">From the field to your doorstep</p><h1>My orders</h1><p>Follow every fresh delivery, from harvest to home.</p></div><button className="button button-primary" type="button" onClick={() => navigate('Marketplace')}>Browse fresh produce <ArrowRight size={15} /></button></div>
      <div className="order-filters"><button className="selected" type="button">All orders <strong>{basketProducts.length || 3}</strong></button><button type="button">In progress <strong>{basketProducts.length ? 1 : 2}</strong></button><button type="button">Delivered <strong>1</strong></button><button type="button">Cancelled <strong>0</strong></button></div>
      <div className="orders-layout"><section className="order-list">
        {(basketProducts.length ? basketProducts : products.slice(0, 3)).map((product, index) => <article className="panel order-card" key={product.id}><div className="order-card-top"><strong>#{index === 0 ? 'FK-1028' : `FK-10${27 - index}`}</strong><span>Placed Nov 25, 2026</span><span className={`status-pill ${index === 0 ? 'status-transit' : 'status-delivered'}`}>{index === 0 ? 'In transit' : 'Preparing harvest'}</span></div><div className="order-product"><span className={`order-produce order-${product.color}`}>{product.image ? <img src={product.image} alt="" /> : product.crop}</span><div><strong>{product.name}</strong><small>{product.farm}</small><span>{cart[product.id] || 3} kg × ₱{product.price}/kg</span></div><strong>₱{product.price * (cart[product.id] || 3)}.00</strong></div><div className="order-card-bottom"><span>Arrives Fri, Nov 27 · 10 AM–12 PM</span><button className="text-button" type="button">View order details <ArrowRight size={13} /></button></div></article>)}
      </section><aside className="panel delivery-panel"><p className="eyebrow">Track your delivery</p><h2>Order #{basketProducts.length ? 'FK-1028' : 'FK-1029'} · Reyes Family Farm</h2><div className="delivery-current"><small>Current location · in transit</small><strong>Valenzuela distribution hub</strong><span>Valenzuela City, Metro Manila</span></div><div className="delivery-steps"><div className="step complete"><span>✓</span><p><strong>Harvested & packed</strong><small>Benguet · Nov 26, 4:30 PM</small></p></div><div className="step complete"><span>2</span><p><strong>At the local sorting hub</strong><small>Valenzuela · Nov 27, 8:40 AM</small></p></div><div className="step"><span>3</span><p><strong>Out for delivery</strong><small>Next: handoff to local rider</small></p></div><div className="step"><span>4</span><p><strong>Delivered to your doorstep</strong><small>Expected by 12 PM</small></p></div></div><div className="delivery-help">A question about this delivery? <button type="button">Get help <ArrowRight size={12} /></button></div></aside></div>
    </div>
  )
}

function NotificationsPage({ notifications, navigate }) {
  const groups = [{ label: 'Today', items: notifications.filter((item) => item.time !== 'Yesterday') }, { label: 'Earlier', items: notifications.filter((item) => item.time === 'Yesterday') }]
  return (
    <div className="notifications-page">
      <div className="section-title-row"><div><p className="eyebrow">Good news travels</p><h1>Notifications</h1><p>Stay close to the people and stories you care about.</p></div><button className="button button-outline" type="button" onClick={() => navigate('Community')}>Back to community <ArrowRight size={14} /></button></div>
      <div className="notification-list">{groups.filter((group) => group.items.length).map((group) => <section key={group.label}><h2 className="notification-group-title">{group.label}</h2>{group.items.map((item) => <article className={`panel notification-card ${item.unread ? 'unread' : ''}`} key={item.id}><span className={`notification-icon notification-${item.icon}`}>{item.icon === 'like' ? <Heart size={17} /> : item.icon === 'event' ? <UsersRound size={17} /> : <MessageCircle size={17} />}</span><div><strong>{item.title}</strong><p>{item.detail}</p><small>{item.time}</small></div>{item.unread && <span className="unread-dot" aria-label="Unread"></span>}</article>)}</section>)}</div>
      <aside className="notification-tip"><Bell size={17} /><span><strong>You’re all caught up.</strong><small>We’ll let you know when your neighbors share something new.</small></span></aside>
    </div>
  )
}

function ProfilePage({ posts, navigate, followingCount, userName, initials, roleLabel }) {
  return (
    <div className="profile-page">
      <section className="panel profile-detail"><div className="profile-detail-cover"></div><div className="profile-detail-content"><Avatar initials={initials} color="green" size="xlarge" /><div className="profile-detail-heading"><div><h1>{userName}</h1><p>{roleLabel} · Quezon City, Metro Manila</p></div><button className="button button-outline" type="button"><UserRound size={15} /> Edit profile</button></div><p className="profile-bio">Always learning from the people who grow our food. Here to share ideas, support local farms, and find the freshest harvests. 🌱</p><div className="profile-detail-stats"><span><strong>{followingCount}</strong> Following</span><span><strong>{posts.length}</strong> Stories</span><span><strong>8</strong> Neighbors</span><span><strong>2024</strong> Joined</span></div></div></section>
      <div className="section-title-row profile-post-heading"><div><p className="eyebrow">From your journal</p><h2>Your stories</h2></div><button className="button button-primary" type="button" onClick={() => navigate('Community')}><Plus size={15} /> Share a story</button></div>
      {posts.length ? <div className="profile-stories">{posts.map((post) => <article className="panel profile-story" key={post.id}>{post.image ? <img className="story-photo" src={post.image} alt="" /> : <span className={`story-emoji story-${post.color}`}>{post.crop}</span>}<div><span className="topic-chip">{post.topic}</span><p>{post.text}</p><small>{post.time} · {post.likes} neighbors liked this</small></div></article>)}</div> : <div className="panel empty-state"><h3>Your next story starts here.</h3><p>Share a tip, a question, or a moment from the farm.</p><button className="button button-primary" type="button" onClick={() => navigate('Community')}>Create your first post</button></div>}
    </div>
  )
}

function CreatorStudioPage({ posts, editingPost, setEditingPost, saveEdit, removePost, navigate }) {
  return (
    <div className="studio-page">
      <div className="section-title-row"><div><p className="eyebrow">Your community publishing tools</p><h1>Creator studio</h1><p>Review and manage the stories you’ve shared.</p></div><button className="button button-primary" type="button" onClick={() => navigate('Community')}><Plus size={15} /> Write a story</button></div>
      <div className="studio-notice"><Bookmark size={17} /><span><strong>Browser demo</strong><small>These creator controls are a front-end preview. Admin access and shared storage are not configured.</small></span></div>
      <div className="studio-stats"><div className="panel"><span>Total stories</span><strong>{posts.length}</strong></div><div className="panel"><span>Community likes</span><strong>{posts.reduce((total, post) => total + post.likes, 0)}</strong></div><div className="panel"><span>Comments</span><strong>{posts.reduce((total, post) => total + post.comments.length, 0)}</strong></div></div>
      <div className="studio-list">{posts.map((post) => <article className="panel studio-post" key={post.id}>{post.image ? <img className="story-photo" src={post.image} alt="" /> : <span className={`story-emoji story-${post.color}`}>{post.crop}</span>}<div className="studio-post-main"><span className="topic-chip">{post.topic}</span><p>{post.text}</p><small>{post.time} · {post.likes} likes · {post.comments.length} comments</small>{editingPost === post.id && <form className="edit-post-form" onSubmit={(event) => saveEdit(event, post.id)}><textarea name="post-text" defaultValue={post.text} maxLength={700} aria-label="Edit post text" /><div><button className="button button-outline" type="button" onClick={() => setEditingPost(null)}>Cancel</button><button className="button button-primary" type="submit">Save changes</button></div></form>}</div><div className="studio-post-actions"><button className="button button-outline" type="button" onClick={() => setEditingPost(editingPost === post.id ? null : post.id)}>{editingPost === post.id ? 'Close editor' : 'Edit'}</button><button className="delete-button" type="button" onClick={() => removePost(post.id)} aria-label={`Delete post: ${post.text.slice(0, 32)}`}><X size={16} /> Delete</button></div></article>)}</div>
    </div>
  )
}

function HelpPage({ navigate }) {
  return (
    <div className="help-page">
      <div className="section-title-row"><div><p className="eyebrow">A good place to grow</p><h1>Community guidelines</h1><p>Simple ways to make FarmKonek welcoming and useful for everyone.</p></div><button className="button button-outline" type="button" onClick={() => navigate('Community')}>Back to feed</button></div>
      <div className="guideline-grid">{[
        ['Share what you know', 'Field-tested advice is valuable. Share your experience, and remember that every farm and growing season is different.'],
        ['Give neighbors credit', 'Celebrate the people behind the harvest. Ask before sharing someone else’s photos or stories.'],
        ['Keep it kind', 'Disagree with ideas, not people. Help make this a friendly place for farmers, buyers, and curious neighbors.'],
        ['Trade fairly and safely', 'Keep prices clear, respect agreed arrangements, and use care when meeting new people in person.'],
      ].map(([title, detail], index) => <article className="panel guideline-card" key={title}><span className={`guideline-number guideline-number-${index}`}>0{index + 1}</span><h2>{title}</h2><p>{detail}</p></article>)}</div>
      <section className="help-contact"><span><CircleHelp size={19} /></span><div><strong>Need a hand?</strong><p>Our community grows stronger when we look out for one another.</p></div><button className="button button-primary" type="button" onClick={() => navigate('Community')}>Visit the community <ArrowRight size={14} /></button></section>
    </div>
  )
}

export default App
