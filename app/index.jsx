import { View, Text, StyleSheet, TouchableOpacity, Animated, StatusBar, Linking } from 'react-native';
import { useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function Intro() {
  const router = useRouter();
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  
  // Thunder bolt animations
  const thunder1 = useRef(new Animated.Value(0)).current;
  const thunder2 = useRef(new Animated.Value(0)).current;
  const thunder3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Title animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 10,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    // Button animation with delay
    Animated.timing(buttonAnim, {
      toValue: 1,
      duration: 800,
      delay: 600,
      useNativeDriver: true,
    }).start();

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Thunder animations - staggered random flashes
    const thunderAnimation = () => {
      Animated.stagger(800, [
        Animated.sequence([
          Animated.timing(thunder1, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(thunder1, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(thunder2, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(thunder2, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(thunder3, {
            toValue: 1,
            duration: 120,
            useNativeDriver: true,
          }),
          Animated.timing(thunder3, {
            toValue: 0,
            duration: 120,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        // Repeat with random delay
        setTimeout(thunderAnimation, Math.random() * 2000 + 1000);
      });
    };

    setTimeout(thunderAnimation, 1000);
  }, []);

  const openCreatorLink = async () => {
    const url = 'https://anishkumar-v2.vercel.app/';
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    }
  };

  const glowScale = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Gradient Background */}
      <LinearGradient
        colors={['#FF6B6B', '#C92A2A', '#FF6B6B']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Thunder Bolts */}
      <Animated.Text style={[styles.thunder, styles.thunder1, { opacity: thunder1 }]}>
        ⚡
      </Animated.Text>
      <Animated.Text style={[styles.thunder, styles.thunder2, { opacity: thunder2 }]}>
        ⚡
      </Animated.Text>
      <Animated.Text style={[styles.thunder, styles.thunder3, { opacity: thunder3 }]}>
        ⚡
      </Animated.Text>
      <Animated.Text style={[styles.thunder, styles.thunder4, { opacity: thunder1 }]}>
        ⚡
      </Animated.Text>

      <SafeAreaView style={styles.safeArea}>
        {/* Creator Button */}
        <TouchableOpacity
          style={styles.creatorButton}
          onPress={openCreatorLink}
          activeOpacity={0.7}
        >
          <Text style={styles.creatorText}>👨‍💻 Creator</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          {/* Animated Title with Glow */}
          <Animated.View
            style={[
              styles.titleContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.glowContainer,
                {
                  transform: [{ scale: glowScale }],
                  opacity: glowAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 0.8],
                  }),
                },
              ]}
            >
              <Text style={styles.emojiGlow}>⚡</Text>
            </Animated.View>
            <Text style={styles.emoji}>⚡</Text>
            <Text style={styles.title}>POKEDOM</Text>
            <View style={styles.underline} />
            <Text style={styles.subtitle}>Gotta Catch 'Em All!</Text>
          </Animated.View>

          {/* Animated Button */}
          <Animated.View
            style={[
              styles.buttonContainer,
              {
                opacity: buttonAnim,
                transform: [
                  {
                    translateY: buttonAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push('/onboarding')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#fff', '#f0f0f0']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.buttonText}>Enter the World of Pokemon</Text>
                <Text style={styles.buttonEmoji}>🎮</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>Made with ❤️ by Pokemon Trainers</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  creatorButton: {
    position: 'absolute',
    top: 10,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    zIndex: 10,
  },
  creatorText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 80,
  },
  glowContainer: {
    position: 'absolute',
    top: 0,
  },
  emojiGlow: {
    fontSize: 120,
    opacity: 0.3,
  },
  emoji: {
    fontSize: 100,
    marginBottom: 10,
    textShadowColor: '#FFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  title: {
    fontSize: 60,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 12,
  },
  underline: {
    width: 200,
    height: 4,
    backgroundColor: '#fff',
    marginTop: 10,
    borderRadius: 2,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#fff',
    marginTop: 15,
    fontWeight: '600',
    opacity: 0.95,
    fontStyle: 'italic',
  },
  buttonContainer: {
    width: '100%',
  },
  button: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FF6B6B',
    fontSize: 18,
    fontWeight: '800',
    marginRight: 8,
  },
  buttonEmoji: {
    fontSize: 24,
  },
  footer: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 20,
    fontWeight: '500',
  },
  thunder: {
    position: 'absolute',
    fontSize: 60,
    color: '#FFD700',
    textShadowColor: '#FFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  thunder1: {
    top: '15%',
    left: '10%',
    transform: [{ rotate: '-25deg' }],
  },
  thunder2: {
    top: '25%',
    right: '15%',
    transform: [{ rotate: '35deg' }],
  },
  thunder3: {
    bottom: '30%',
    left: '15%',
    transform: [{ rotate: '-45deg' }],
  },
  thunder4: {
    bottom: '35%',
    right: '10%',
    transform: [{ rotate: '20deg' }],
  },
});
