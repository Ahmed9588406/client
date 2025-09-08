import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  Image, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  StatusBar,
  RefreshControl,
  Dimensions,
  Alert,
  StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BACKEND_URL = "http://172.16.209.240:3000/videos";
const { width } = Dimensions.get('window');

export default function VideoListScreen({ navigation }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [debugInfo, setDebugInfo] = useState('');

  const fetchVideos = async () => {
    try {
      setError(null);
      setDebugInfo('Fetching data...');
      
      const res = await fetch(BACKEND_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      
      const data = await res.json();
      
      // Debug: Log the received data structure
      console.log('Raw response:', data);
      console.log('Response type:', typeof data);
      console.log('Is array:', Array.isArray(data));
      
      // Handle different response structures
      let videoData = [];
      if (Array.isArray(data)) {
        videoData = data;
      } else if (data.videos && Array.isArray(data.videos)) {
        videoData = data.videos;
      } else if (data.data && Array.isArray(data.data)) {
        videoData = data.data;
      } else if (typeof data === 'object' && data !== null) {
        // If it's an object, try to extract video-like properties
        videoData = [data];
      }
      
      console.log('Processed video data:', videoData);
      console.log('Video count:', videoData.length);
      
      // Validate and clean the data
      const validVideos = videoData.filter(item => {
        if (!item || typeof item !== 'object') return false;
        
        // Check for any possible ID field
        const hasId = item.videoId || item.id || item._id || item.video_id;
        if (!hasId) {
          console.warn('Video item missing ID:', item);
        }
        return hasId;
      });
      
      setDebugInfo(`Loaded ${validVideos.length} videos`);
      setVideos(validVideos);
      
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
      setDebugInfo(`Error: ${err.message}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVideos();
  };

  const formatDuration = (duration) => {
    if (!duration) return '';
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatViews = (views) => {
    if (!views) return '';
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K views`;
    }
    return `${views} views`;
  };

  // Debug function to show raw data
  const showDebugInfo = () => {
    Alert.alert(
      'Debug Info',
      `Videos count: ${videos.length}\n${debugInfo}\n\nFirst video: ${JSON.stringify(videos[0], null, 2)}`,
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <View style={styles.emptyCard}>
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text style={{ marginTop: 16, color: '#374151', fontSize: 18, fontWeight: '500' }}>Loading videos...</Text>
            <Text style={{ marginTop: 8, color: '#6b7280', fontSize: 15 }}>Please wait a moment</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
          <View style={styles.emptyCard}>
            <View style={[styles.emptyIcon, { backgroundColor: '#fee2e2' }]}> 
              <Text style={{ color: '#ef4444', fontSize: 28 }}>⚠️</Text>
            </View>
            <Text style={{ color: '#1f2937', fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>Connection Error</Text>
            <Text style={{ color: '#4b5563', textAlign: 'center', marginBottom: 24 }}>{error}</Text>
            <TouchableOpacity
              onPress={() => {
                setLoading(true);
                fetchVideos();
              }}
              style={styles.refreshBtn}
            >
              <Text style={styles.refreshBtnText}>Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={showDebugInfo}
              style={styles.debugBtnEmpty}
            >
              <Text style={styles.debugBtnEmptyText}>Show Debug Info</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const renderVideoItem = ({ item, index }) => {
    // Handle YouTube API response structure vs custom structure
    const isYouTubeAPIFormat = item.snippet && item.contentDetails;
    
    let videoId, title, thumbnail, channel, views, duration, publishedAt;
    
    if (isYouTubeAPIFormat) {
      // YouTube API format
      videoId = item.id || item.videoId;
      title = item.snippet.title;
      channel = item.snippet.channelTitle;
      thumbnail = item.snippet.thumbnails?.high?.url || 
                 item.snippet.thumbnails?.medium?.url || 
                 item.snippet.thumbnails?.default?.url;
      publishedAt = new Date(item.snippet.publishedAt).toLocaleDateString();
      
      // Parse ISO 8601 duration (PT4M13S -> 4:13)
      if (item.contentDetails.duration) {
        const match = item.contentDetails.duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
        const hours = (match[1] || '').replace('H', '') || 0;
        const minutes = (match[2] || '').replace('M', '') || 0;
        const seconds = (match[3] || '').replace('S', '') || 0;
        duration = parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds);
      }
    } else {
      // Custom format (your backend structure)
      videoId = item.videoId || item.id || item._id || item.video_id || `video_${index}`;
      title = item.title || item.name || item.videoTitle || 'Untitled Video';
      thumbnail = item.thumbnail || item.thumb || item.image || item.thumbnailUrl;
      channel = item.channel || item.channelName || item.author || item.uploader || 'Unknown Channel';
      views = item.views || item.viewCount || null;
      duration = item.duration;
      publishedAt = item.publishedAt || item.published || item.uploadDate || null;
    }
    
    // Fallback thumbnail if none provided
    if (!thumbnail) {
      thumbnail = 'https://via.placeholder.com/400x225/e5e7eb/6b7280?text=No+Image';
    }
    
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Player', { 
          videoId: videoId, 
          title: title,
          channel: channel,
          views: views,
          publishedAt: publishedAt,
          description: isYouTubeAPIFormat ? item.snippet.description : item.description
        })}
        activeOpacity={0.7}
      >
        <View style={{ position: 'relative' }}>
          <Image
            source={{ uri: thumbnail }}
            style={styles.thumbnail}
            onError={(e) => {
              console.log('Image load error for:', title, e.nativeEvent.error);
            }}
          />
          {duration && (
            <View style={styles.duration}>
              <Text style={styles.durationText}>
                {formatDuration(duration)}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.cardContent}>
          <View style={{ flexDirection: 'row' }}>
            {(item.channelAvatar || item.avatar) && (
              <Image
                source={{ uri: item.channelAvatar || item.avatar }}
                style={styles.avatar}
                onError={(e) => console.log('Avatar load error:', e.nativeEvent.error)}
              />
            )}
            <View style={{ flex: 1 }}>
              <Text 
                style={styles.title}
                numberOfLines={2}
              >
                {title}
              </Text>
              <Text style={styles.channel}>
                {channel}
              </Text>
              <View style={styles.metaRow}>
                {views && (
                  <>
                    <Text style={styles.metaText}>
                      {formatViews(views)}
                    </Text>
                    {publishedAt && <Text style={styles.dot}>•</Text>}
                  </>
                )}
                {publishedAt && (
                  <Text style={styles.metaText}>
                    {publishedAt}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={styles.headerTitle}>Videos</Text>
          <Text style={styles.headerSubtitle}>
            {videos.length} {videos.length === 1 ? 'video' : 'videos'} available
          </Text>
        </View>
        <TouchableOpacity
          onPress={showDebugInfo}
          style={styles.debugBtn}
        >
          <Text style={styles.debugBtnText}>Debug</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <Text style={{ color: '#9ca3af', fontSize: 28 }}>📹</Text>
        </View>
        <Text style={styles.emptyTitle}>No videos found</Text>
        <Text style={styles.emptyText}>
          The server returned data but no videos could be displayed.
        </Text>
        <Text style={styles.emptyDebug}>
          {debugInfo}
        </Text>
        <View style={styles.emptyBtnRow}>
          <TouchableOpacity
            onPress={onRefresh}
            style={styles.refreshBtn}
          >
            <Text style={styles.refreshBtnText}>Refresh</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={showDebugInfo}
            style={styles.debugBtnEmpty}
          >
            <Text style={styles.debugBtnEmptyText}>Debug</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <FlatList
        data={videos}
        keyExtractor={(item, index) => {
          const id = item.videoId || item.id || item._id || item.video_id || index.toString();
          return id.toString();
        }}
        renderItem={renderVideoItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#3b82f6"]}
            tintColor="#3b82f6"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={videos.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: 192,
    resizeMode: 'cover',
  },
  duration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  cardContent: {
    padding: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    marginTop: 4,
  },
  title: {
    fontWeight: '600',
    color: '#111827',
    fontSize: 16,
    marginBottom: 6,
  },
  channel: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    color: '#6b7280',
    fontSize: 12,
  },
  dot: {
    color: '#9ca3af',
    fontSize: 12,
    marginHorizontal: 4,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  headerSubtitle: {
    color: '#4b5563',
    fontSize: 13,
  },
  debugBtn: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  debugBtnText: {
    color: '#6b7280',
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 60,
  },
  emptyCard: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    backgroundColor: '#f3f4f6',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#1f2937',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    color: '#4b5563',
    textAlign: 'center',
    marginBottom: 24,
    fontSize: 15,
  },
  emptyDebug: {
    color: '#6b7280',
    textAlign: 'center',
    fontSize: 13,
    marginBottom: 24,
  },
  emptyBtnRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  refreshBtn: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 8,
  },
  refreshBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  debugBtnEmpty: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  debugBtnEmptyText: {
    color: '#374151',
    fontWeight: '600',
  },
});