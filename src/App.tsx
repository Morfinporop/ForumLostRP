import { useState } from 'react';
import { NavigationState } from './types/forum';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import CategoryList from './components/CategoryList';
import ChannelView from './components/ChannelView';
import PostView from './components/PostView';
import PolicyPage from './components/PolicyPage';
import TermsPage from './components/TermsPage';
import AboutPage from './components/AboutPage';
import ProfilePage from './components/ProfilePage';
import AdminPage from './components/AdminPage';
import Footer from './components/Footer';

export default function App() {
  const [navigation, setNavigation] = useState<NavigationState>({ page: 'home' });

  const renderContent = () => {
    switch (navigation.page) {
      case 'home':
        return <CategoryList setNavigation={setNavigation} />;
      case 'channel':
        if (!navigation.channelId) return null;
        return (
          <ChannelView
            channelId={navigation.channelId}
            setNavigation={setNavigation}
          />
        );
      case 'post':
        if (!navigation.channelId || !navigation.postId) return null;
        return (
          <PostView
            channelId={navigation.channelId}
            postId={navigation.postId}
            setNavigation={setNavigation}
          />
        );
      case 'policy':
        return <PolicyPage setNavigation={setNavigation} />;
      case 'terms':
        return <TermsPage setNavigation={setNavigation} />;
      case 'about':
        return <AboutPage setNavigation={setNavigation} />;
      case 'profile':
        return <ProfilePage setNavigation={setNavigation} />;
      case 'admin':
        return <AdminPage setNavigation={setNavigation} />;
      default:
        return <CategoryList setNavigation={setNavigation} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Background */}
      <div className="main-bg" />
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      <Header navigation={navigation} setNavigation={setNavigation} />
      
      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full relative z-10">
        <div className="flex gap-8">
          <div className="flex-1 min-w-0">
            {renderContent()}
          </div>
          <Sidebar navigation={navigation} setNavigation={setNavigation} />
        </div>
      </main>

      <Footer setNavigation={setNavigation} />
    </div>
  );
}
