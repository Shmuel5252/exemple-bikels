import React, { createContext, useState, useEffect, useContext } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(localStorage.getItem('language') || 'en');

    useEffect(() => {
        localStorage.setItem('language', language);
        // Handle RTL/LTR based on language
        if (language === 'he') {
            document.documentElement.setAttribute('dir', 'rtl');
            document.documentElement.lang = 'he';
        } else {
            document.documentElement.setAttribute('dir', 'ltr');
            document.documentElement.lang = 'en';
        }
    }, [language]);

    const toggleLanguage = (lang) => {
        setLanguage(lang);
    };

    // Simple dictionary for translations
    const translations = {
        en: {
            home: 'Home',
            map: 'Map',
            marketplace: 'Marketplace',
            myGarage: 'My Garage',
            logout: 'Logout',
            login: 'Login',
            register: 'Register',
            planRoute: 'Plan Route',
            recentRoutes: 'Recent Routes',
            communityUpdates: 'Community Updates',
            welcome: 'Welcome back',
            rider: 'Rider',
            ready: 'Ready for your next adventure?',
            ride: 'Ride',
            noRoutes: 'No recent routes found.',
            noUpdates: 'No recent updates.',
            km: 'km',
            easy: 'Easy',
            medium: 'Medium',
            hard: 'Hard',
            expert: 'Expert',
            comingSoon: 'Coming soon! Buy and sell gear with the community.'
        },
        he: {
            home: 'בית',
            map: 'מפה',
            marketplace: 'שוק',
            myGarage: 'המוסך שלי',
            logout: 'התנתק',
            login: 'התחבר',
            register: 'הרשמה',
            planRoute: 'תכנן מסלול',
            recentRoutes: 'מסלולים אחרונים',
            communityUpdates: 'עדכוני קהילה',
            welcome: 'ברוך שובך',
            rider: 'רוכב',
            ready: 'מוכן להרפתקה הבאה?',
            ride: 'רוכב על',
            noRoutes: 'לא נמצאו מסלולים אחרונים.',
            noUpdates: 'אין עדכונים אחרונים.',
            km: 'ק"מ',
            easy: 'קל',
            medium: 'בינוני',
            hard: 'קשה',
            expert: 'מומחה',
            comingSoon: 'בקרוב! קנה ומכור ציוד עם הקהילה.'
        }
    };

    const t = (key) => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};
