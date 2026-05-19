import {useUserStore} from "@/store/user.js";
import {useSettingStore} from "@/store/setting.js";
import {useAccountStore} from "@/store/account.js";
import {loginUserInfo} from "@/request/my.js";
import {permsToRouter} from "@/perm/perm.js";
import router from "@/router";
import {websiteConfig} from "@/request/setting.js";
import i18n from "@/i18n/index.js";

const mockSetting = {
    title: 'Cloud Mail',
    domainList: ['@example.com'],
    register: 0,
    loginDomain: 1,
    regKey: 2,
    addEmail: 0,
    manyEmail: 1,
    receive: 0,
    send: 0,
    autoRefresh: 3,
    noRecipient: 1,
    r2Domain: '',
    storageType: '',
    loginOpacity: 1,
    background: '',
    tgBotStatus: 1,
    forwardStatus: 1,
    ruleType: 0,
    notice: 1,
    registerVerify: 1,
    addEmailVerify: 1,
    regVerifyOpen: false,
    siteKey: '',
    secretKey: '',
    resendTokens: {},
    minEmailPrefix: 1,
    linuxdoSwitch: false,
    linuxdoClientId: '',
    linuxdoCallbackUrl: ''
}

export async function init() {
    document.title = '\u200B'

    const settingStore = useSettingStore();
    const userStore = useUserStore();
    const accountStore = useAccountStore();

    const token = localStorage.getItem('token');
    if (!settingStore.lang) {
        let lang = navigator.language.split('-')[0]
        lang = lang === 'zh' ? lang : 'en'
        settingStore.lang = lang
    }

    i18n.global.locale.value = settingStore.lang

    let setting = null;

    if (token) {
        const userPromise = loginUserInfo().catch(e => {
            console.error(e);
            return null;
        });

        try {
            const [s, user] = await Promise.all([websiteConfig(), userPromise]);
            setting = s;
        } catch (e) {
            console.warn('后端服务未连接，使用模拟数据', e);
            setting = mockSetting;
        }

        settingStore.settings = setting;
        settingStore.domainList = setting.domainList;
        document.title = setting.title;

        if (user) {
            accountStore.currentAccountId = user.account.accountId;
            accountStore.currentAccount = user.account;
            userStore.user = user;

            const routers = permsToRouter(user.permKeys);
            routers.forEach(routerData => {
                router.addRoute('layout', routerData);
            });
        }

    } else {
        try {
            setting = await websiteConfig();
        } catch (e) {
            console.warn('后端服务未连接，使用模拟数据', e);
            setting = mockSetting;
        }
        settingStore.settings = setting;
        settingStore.domainList = setting.domainList;
        document.title = setting.title;
    }

    removeLoading();
}

function removeLoading() {
    if (window.innerWidth < 1025) {
        document.documentElement.style.setProperty('--loading-hide-transition', 'none')
    }
    const doc = document.getElementById('loading-first');
    doc.classList.add('loading-hide')
    setTimeout(() => {
        doc.remove()
    },1000)
}