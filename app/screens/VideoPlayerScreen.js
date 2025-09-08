import React, { useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    Share,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import YoutubePlayer from 'react-native-youtube-iframe';
// NativeWind import

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function VideoPlayerScreen({ route, navigation }) {
  const { videoId, title, channel, views, publishedAt, description } = route.params;
  const playerRef = useRef();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const onStateChange = (state) => {
    if (state === 'ended') {
      setIsPlaying(false);
    }
  };

  const onFullScreenChange = (isFullScreen) => {
    setIsFullscreen(isFullScreen);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this video: ${title}\nhttps://youtube.com/watch?v=${videoId}`,
        url: `https://youtube.com/watch?v=${videoId}`,
        title: title,
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share video');
    }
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

  const ActionButton = ({ icon, label, onPress, active = false }) => (
    <TouchableOpacity 
      onPress={onPress}
      style={[styles.actionButton, active ? styles.actionButtonActive : styles.actionButtonInactive]}
      activeOpacity={0.7}
    >
      <Text style={[styles.actionIcon, active ? styles.actionIconActive : styles.actionIconInactive]}>
        {icon}
      </Text>
      <Text style={[styles.actionLabel, active ? styles.actionLabelActive : styles.actionLabelInactive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  if (isFullscreen) {
    return (
      <View style={styles.fullscreenContainer}>
        <StatusBar hidden />
        <YoutubePlayer
          ref={playerRef}
          height={screenHeight}
          width={screenWidth}
          videoId={videoId}
          play={isPlaying}
          onChangeState={onStateChange}
          onFullScreenChange={onFullScreenChange}
          initialPlayerParams={{
            controls: true,
            showClosedCaptions: true,
            modestbranding: true,
          }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerBtn}
        >
          <Text style={styles.headerBtnIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Now Playing
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleShare}
          style={styles.headerBtn}
        >
          <Text style={styles.headerBtnIcon}>⤴</Text>
        </TouchableOpacity>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Video Player */}
        <View style={styles.playerContainer}>
          <YoutubePlayer
            ref={playerRef}
            height={screenWidth * 0.56}
            width={screenWidth}
            videoId={videoId}
            play={isPlaying}
            onChangeState={onStateChange}
            onFullScreenChange={onFullScreenChange}
            initialPlayerParams={{
              controls: true,
              showClosedCaptions: true,
              modestbranding: true,
              rel: false,
            }}
          />
        </View>
        {/* Video Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.videoTitle}>
            {title}
          </Text>
          <View style={styles.metaRow}>
            <View>
              {views && (
                <Text style={styles.viewsText}>
                  {formatViews(views)}
                </Text>
              )}
              {publishedAt && (
                <Text style={styles.publishedText}>
                  Published {publishedAt}
                </Text>
              )}
            </View>
          </View>
          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <ActionButton
              icon={liked ? "👍" : "👍"}
              label="Like"
              onPress={() => setLiked(!liked)}
              active={liked}
            />
            <ActionButton
              icon="👎"
              label="Dislike"
              onPress={() => {}}
            />
            <ActionButton
              icon="⤴"
              label="Share"
              onPress={handleShare}
            />
            <ActionButton
              icon="💾"
              label="Save"
              onPress={() => {}}
            />
          </View>
          {/* Channel Info */}
          {channel && (
            <View style={styles.channelRow}>
              <View style={styles.channelInfoRow}>
                <View style={styles.channelAvatar}>
                  <Text style={styles.channelAvatarText}>
                    {channel.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.channelTextContainer}>
                  <Text style={styles.channelName}>
                    {channel}
                  </Text>
                  <Text style={styles.channelRole}>
                    Content creator
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setSubscribed(!subscribed)}
                style={[styles.subscribeBtn, subscribed ? styles.subscribeBtnActive : styles.subscribeBtnInactive]}
              >
                <Text style={[styles.subscribeText, subscribed ? styles.subscribeTextActive : styles.subscribeTextInactive]}>
                  {subscribed ? 'Subscribed' : 'Subscribe'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {/* Description */}
          {description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>
                Description
              </Text>
              <Text style={styles.descriptionText}>
                {showMore ? description : `${description.substring(0, 150)}...`}
              </Text>
              {description.length > 150 && (
                <TouchableOpacity
                  onPress={() => setShowMore(!showMore)}
                  style={styles.showMoreBtn}
                >
                  <Text style={styles.showMoreText}>
                    {showMore ? 'Show less' : 'Show more'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          {/* Comments Section Placeholder */}
          <View style={styles.commentsContainer}>
            <Text style={styles.commentsTitle}>
              Comments
            </Text>
            <View style={styles.commentsRow}>
              <View style={styles.commentsAvatar}></View>
              <Text style={styles.commentsInput}>
                Add a comment...
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
      {/* Bottom Play Controls */}
      
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  headerBtnIcon: {
    color: '#374151',
    fontSize: 18,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontWeight: '600',
    color: '#1f2937',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  playerContainer: {
    backgroundColor: '#000',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  infoContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  videoTitle: {
    fontWeight: 'bold',
    fontSize: 20,
    color: '#111827',
    marginBottom: 12,
    lineHeight: 26,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  viewsText: {
    color: '#4b5563',
    fontSize: 14,
    marginBottom: 2,
  },
  publishedText: {
    color: '#6b7280',
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 20,
    marginBottom: 16,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionButtonActive: {
    backgroundColor: '#dbeafe',
  },
  actionButtonInactive: {
    backgroundColor: '#f3f4f6',
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 2,
  },
  actionIconActive: {
    color: '#2563eb',
  },
  actionIconInactive: {
    color: '#4b5563',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionLabelActive: {
    color: '#2563eb',
  },
  actionLabelInactive: {
    color: '#4b5563',
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 20,
    marginBottom: 16,
  },
  channelInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  channelAvatar: {
    width: 48,
    height: 48,
    backgroundColor: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  channelAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  channelTextContainer: {
    flex: 1,
  },
  channelName: {
    fontWeight: '600',
    color: '#111827',
    fontSize: 16,
  },
  channelRole: {
    color: '#4b5563',
    fontSize: 13,
  },
  subscribeBtn: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
  },
  subscribeBtnActive: {
    backgroundColor: '#f3f4f6',
  },
  subscribeBtnInactive: {
    backgroundColor: '#ef4444',
  },
  subscribeText: {
    fontWeight: '600',
    fontSize: 15,
  },
  subscribeTextActive: {
    color: '#374151',
  },
  subscribeTextInactive: {
    color: '#fff',
  },
  descriptionContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 20,
    padding: 16,
    marginBottom: 8,
  },
  descriptionTitle: {
    fontWeight: '600',
    color: '#111827',
    fontSize: 16,
    marginBottom: 8,
  },
  descriptionText: {
    color: '#374151',
    fontSize: 14,
    lineHeight: 20,
  },
  showMoreBtn: {
    marginTop: 8,
  },
  showMoreText: {
    color: '#2563eb',
    fontWeight: '500',
    fontSize: 14,
  },
  commentsContainer: {
    marginTop: 24,
    backgroundColor: '#f9fafb',
    borderRadius: 20,
    padding: 16,
  },
  commentsTitle: {
    fontWeight: '600',
    color: '#111827',
    fontSize: 16,
    marginBottom: 12,
  },
  commentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentsAvatar: {
    width: 32,
    height: 32,
    backgroundColor: '#d1d5db',
    borderRadius: 16,
    marginRight: 12,
  },
  commentsInput: {
    color: '#4b5563',
    fontSize: 14,
    flex: 1,
  },
  bottomControls: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  playBtn: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 18,
  },
});