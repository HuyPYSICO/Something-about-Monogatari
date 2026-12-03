import type { WatchOrderId } from '../data/monogatari-catalog';

export type UiLanguage = 'vi' | 'en';

export interface ArcTranslation {
  summary: string;
  chronologyEra: string;
}

export const ARC_TRANSLATIONS_EN: Record<string, ArcTranslation> = {
  'hitagi-crab': {
    chronologyEra: 'May · 3rd Year High School',
    summary:
      'Koyomi catches Hitagi Senjougahara falling down the school spiral staircase and discovers her body has virtually zero weight.',
  },
  'mayoi-snail': {
    chronologyEra: "Mother's Day · May",
    summary:
      'An elementary school girl carrying an oversized backpack wanders lost through Namiko Park — visible only to Koyomi.',
  },
  'suruga-monkey': {
    chronologyEra: 'Late May',
    summary:
      'Basketball ace Suruga Kanbaru hides a bandaged left arm tied to a ruthless wish made upon the Rainy Devil.',
  },
  'nadeko-snake': {
    chronologyEra: 'Early June',
    summary:
      'At the mountain Kitashirahebi Shrine, the Snake Constricting curse tightens its coils around shy Nadeko Sengoku.',
  },
  'tsubasa-cat': {
    chronologyEra: 'Mid-June',
    summary:
      'Class president Tsubasa Hanekawa’s migraines awaken Black Hanekawa alongside a memorable starry-night date.',
  },
  'koyomi-vamp': {
    chronologyEra: 'Spring Break · Mar 25 – Apr 07',
    summary:
      'The film trilogy recounting the fateful subway encounter where Koyomi gives his blood to save Kiss-Shot Acerola-Orion Heart-Under-Blade.',
  },
  'karen-bee': {
    chronologyEra: 'Summer Break · Late Jul – Early Aug',
    summary:
      'Conman Deishuu Kaiki arrives in town, challenging whether a "fake" trying to be real carries greater value than the original.',
  },
  'tsubasa-family': {
    chronologyEra: 'Golden Week · Apr 29 – May 07',
    summary:
      'The suppressed Golden Week incident where Koyomi uncovers the harsh truth behind Hanekawa’s flawless smile.',
  },
  'tsubasa-tiger': {
    chronologyEra: '2nd Term · Aug 21 – Aug 24',
    summary:
      'Stepping away from Koyomi’s narration, Hanekawa confronts the giant white Tiger born from her own suppressed envy.',
  },
  'mayoi-jiangshi': {
    chronologyEra: 'Aug 20 – Aug 23',
    summary:
      'A 11-year leap into the past reveals an apocalyptic timeline and forces an unforgettable farewell with Shinobu and Hachikuji.',
  },
  'suruga-devil': {
    chronologyEra: 'April · After Koyomi’s Graduation',
    summary:
      'After Araragi graduates, Kanbaru confronts the mysterious "Devil" Rouka Numachi who collects other people’s misfortunes.',
  },
  'nadeko-medusa': {
    chronologyEra: 'Halloween · Oct 31 – Nov 02',
    summary:
      'The white snake apparition Kuchinawa guides Nadeko to shed her timid facade and ascend as the shrine’s new deity.',
  },
  'hitagi-end': {
    chronologyEra: 'New Year · Jan 01 – Feb 01',
    summary:
      'Masterpiece narration through conman Deishuu Kaiki, hired by Senjougahara to deceive a god and save Koyomi.',
  },
  'yotsugi-doll': {
    chronologyEra: 'Feb 13 · Eve of Valentine’s Day',
    summary:
      'Koyomi’s reflection vanishes from mirrors — the irreversible toll of abusing vampiric powers for months.',
  },
  'ougi-formula': {
    chronologyEra: 'Late October',
    summary:
      'Locked inside a mysterious classroom by Ougi Oshino, Koyomi must solve the freshman class trial and confront Sodachi Oikura.',
  },
  'ougi-dark': {
    chronologyEra: 'Mar 13 – Mar 14 · University Exam Morning',
    summary:
      'Returning from the afterlife, Koyomi faces the final truth of Ougi Oshino — resolving the core arc of the Final Season.',
  },
  'koyomi-reverse': {
    chronologyEra: 'Mar 15 · Morning After Graduation',
    summary:
      'The day after graduation, Koyomi steps through his bathroom mirror into an inverted world of reversed personalities.',
  },
  'nadeko-draw': {
    chronologyEra: 'Off Season · Post-Graduation',
    summary:
      'Aspiring manga artist Nadeko Sengoku must track down four shikigami clones of her past selves running loose across town.',
  },
};

export const EPISODE_TRANSLATIONS_EN: Record<string, { title: string; synopsis: string; flashFrameNote: string }> = {
  'bake-01': {
    title: 'Hitagi Crab — Part I',
    synopsis: 'A fateful catch on the spiral staircase and a stapler threat lead Koyomi and Hitagi to Meme Oshino.',
    flashFrameNote: '00:00:04:00 (Akakoma) and 1-frame Spring Break flashback cuts.',
  },
  'bake-02': {
    title: 'Hitagi Crab — Part II',
    synopsis: 'Confronting the Weight Crab aberration and the family secret Senjougahara traded away.',
    flashFrameNote: 'Kurokoma title cards quoting Kizumonogatari interleaved between dialogue.',
  },
  'bake-03': {
    title: 'Mayoi Snail — Part I',
    synopsis: 'Rapid-fire banter between Koyomi and the lost elementary school girl Hachikuji Mayoi.',
    flashFrameNote: 'Street sign diagrams and white text frames mapping psychological labyrinths.',
  },
  'bake-04': {
    title: 'Mayoi Snail — Part II',
    synopsis: 'Senjougahara uncovers the truth of the Lost Snail and delivers a quiet confession under the stars.',
    flashFrameNote: 'Red Akakoma frame marking the turning point between Koyomi and Hitagi.',
  },
  'bake-06': {
    title: 'Suruga Monkey — Part I',
    synopsis: 'Koyomi is ambushed on a rainy night by a figure wielding inhuman strength.',
    flashFrameNote: 'High-contrast monochrome cards quoting the wishes on the Monkey’s Paw.',
  },
  'bake-09': {
    title: 'Nadeko Snake — Part I',
    synopsis: 'Koyomi and Suruga climb the shrine steps to undo a two-layered curse.',
    flashFrameNote: 'Emerald kanji strings detailing the Kitashirahebi Shrine ritual.',
  },
  'bake-12': {
    title: 'Tsubasa Cat — Part II (Starry Sky)',
    synopsis: 'Senjougahara gifts Koyomi the Summer Triangle beneath a clear night sky.',
    flashFrameNote: 'Symmetrical black-and-white flash cuts directed by Tatsuya Oishi.',
  },
  'kizu-01': {
    title: 'Part I: Tekketsu-hen (Iron Blood)',
    synopsis: 'Spring break opens with blood on an abandoned subway platform and a pact with the King of Apparitions.',
    flashFrameNote: 'Stark crimson and obsidian contrast with zero monologues.',
  },
  'kizu-02': {
    title: 'Part II: Nekketsu-hen (Hot Blood)',
    synopsis: 'Facing Dramaturgy, Episode, and Guillotinecutter beneath the blazing sun of Eikou High.',
    flashFrameNote: 'Crimson calligraphy cut-ins during every vampiric transformation.',
  },
  'kizu-03': {
    title: 'Part III: Reiketsu-hen (Cold Blood)',
    synopsis: 'A cruel decision leaves both master and thrall scarred forever.',
    flashFrameNote: 'Stadium arena showdown interspersed with 1-frame memory flashes.',
  },
  'nise-01': {
    title: 'Karen Bee — Part I',
    synopsis: 'The Fire Sisters and Kaiki’s provocation over the true worth of justice.',
    flashFrameNote: 'Mustard yellow cards dissecting "Fake vs. Real".',
  },
  'nise-08': {
    title: 'Tsukihi Phoenix — Part I',
    synopsis: 'Yozuru Kagenui and Yotsugi Ononoki arrive at the Araragi residence.',
    flashFrameNote: 'Platinum Disco OP and Shaft’s iconic toothbrush choreography.',
  },
  'nekob-01': {
    title: 'Tsubasa Family — Part I',
    synopsis: 'A Golden Week stroll interrupted by a tailless white cat beneath car tires.',
    flashFrameNote: 'Kurokoma countdown marking each day of Golden Week.',
  },
  'ss-01': {
    title: 'Tsubasa Tiger — Part I',
    synopsis: 'A colossal white tiger glides past Hanekawa on her morning walk to school.',
    flashFrameNote: 'Vertical-book-formatted letter addressed to Black Hanekawa.',
  },
  'ss-07': {
    title: 'Mayoi Jiangshi — Part I',
    synopsis: 'The shrine torii opens onto a ruined alternate timeline where humanity perished.',
    flashFrameNote: 'Akakoma cards tracking August 20 across two timelines.',
  },
  'hana-01': {
    title: 'Suruga Devil — Part I',
    synopsis: 'Rumors of a Devil who collects misfortunes draw Kanbaru back to an old basketball rival.',
    flashFrameNote: 'Signature mustard-yellow transition cards of Hanamonogatari.',
  },
  'ss-12': {
    title: 'Nadeko Medusa — Part I',
    synopsis: 'Nadeko’s harmless facade fractures in front of Ougi and Kuchinawa.',
    flashFrameNote: 'Mousou Express and the 1-frame locker confrontation.',
  },
  'ss-21': {
    title: 'Hitagi End — Part I',
    synopsis: 'A midnight phone call in snowy Okinawa from a conman’s past.',
    flashFrameNote: 'Kaiki’s opening declaration: "Everything that follows is a lie."',
  },
  'tsuki-01': {
    title: 'Yotsugi Doll — Part I',
    synopsis: 'Yotsugi Ononoki and Yozuru Kagenui warn Koyomi of the point of no return.',
    flashFrameNote: '1-frame bathroom mirror reflection check.',
  },
  'owari1-01': {
    title: 'Ougi Formula — Part I (48m Special)',
    synopsis: 'The Monty Hall problem unlocks memories Koyomi deliberately buried.',
    flashFrameNote: 'Chalkboard equations rotating 360 degrees across 2 frames.',
  },
  'owari1-04': {
    title: 'Sodachi Lost — Part I',
    synopsis: 'Sodachi Oikura’s vanished letter and a visit to an abandoned house with Hanekawa.',
    flashFrameNote: 'Crimson transition card signaling the truth of the Oikura household.',
  },
  'owari2-05': {
    title: 'Ougi Dark — Part I',
    synopsis: 'Meme Oshino’s unexpected return inside the ruined classroom.',
    flashFrameNote: 'Kurokoma card: "I know everything" vs "I don’t know anything."',
  },
  'zoku-01': {
    title: 'Koyomi Reverse — Part I',
    synopsis: 'A mirror world where Tsukihi speaks softly, Hachikuji has grown up, and regrets take form.',
    flashFrameNote: 'Mirrored Kanji flash frames every time Koyomi crosses scenes.',
  },
  'om-01': {
    title: 'Tsukihi Undo',
    synopsis: 'Living doll Yotsugi Ononoki’s deadpan perspective on a chaotic day at the Araragi home.',
    flashFrameNote: 'Pencil-sketch motion cuts paired with classic Kurokoma cards.',
  },
  'om-02': {
    title: 'Nadeko Draw — Part I',
    synopsis: 'Nadeko confronts manifested shikigami versions of her own past.',
    flashFrameNote: 'Manga manuscript paper palette contrasting with Shaft crimson.',
  },
};

export const WATCH_ORDER_TRANSLATIONS_EN: Record<
  WatchOrderId,
  { name: string; shortName: string; badge: string; description: string }
> = {
  'light-novel': {
    name: 'Light Novel Order (Nisio Isin)',
    shortName: 'Light Novel',
    badge: 'Recommended',
    description:
      'Nisio Isin’s original publication order — preserving mystery pacing and pivotal reveals for Shinobu, Hanekawa, and Ougi.',
  },
  broadcast: {
    name: 'Anime Broadcast Order (Shaft)',
    shortName: 'Broadcast',
    badge: 'TV Release',
    description:
      'Studio Shaft’s original release order from 2009 to 2024, placing the Kizumonogatari film trilogy between Koyomi and Owari II.',
  },
  chronological: {
    name: 'Chronological Timeline Order',
    shortName: 'Chronology',
    badge: 'Rewatch',
    description:
      'Follows in-universe calendar chronology — from Spring Break in Kizumonogatari to the following April in Hanamonogatari.',
  },
};

export function getUiText(lang: UiLanguage) {
  if (lang === 'en') {
    return {
      brand: 'Something about Monogatari',
      nav: {
        library: 'Library',
        watchOrder: 'Watch Order',
        r2Config: 'R2 Setup',
        admin: 'Admin',
        player: 'Player',
        startWatching: 'Start Watching',
        continueWatching: 'Continue',
      },
      langSwitch: {
        label: 'Language',
        vi: 'Tiếng Việt',
        en: 'English',
      },
      hero: {
        openingTag: 'Entry 01',
        narrator: 'Narrator',
        arcHeroine: 'Arc Heroine',
        playBtn: 'Play',
        r2ArchBtn: 'Cloudflare R2 Architecture',
        statArcs: 'Total Story Arcs',
        statArcsVal: (arcs: number, eps: number) => `${arcs} Arcs · ${eps} Episodes`,
        statOrder: 'Active Watch Order',
        statProgress: 'Archive Progress',
        statProgressVal: (done: number, total: number) => `${done}/${total} Watched`,
        statDelivery: 'R2 Stream Delivery',
        deliveryPublic: 'Public CDN',
        deliverySigned: 'Signed URL 4h',
        deliveryLocal: 'Local HLS / MP4',
      },
      orderSection: {
        kicker: 'Narrative Navigation System',
        title: 'Watch Order Switcher',
        autoNextTitle: 'Auto-Next Order',
        active: 'Active',
        select: 'Select',
      },
      catalog: {
        kickerPrefix: 'Catalog sorted by',
        title: 'Saga · Installment · Arc Archive',
        searchLabel: 'Search Arcs or characters',
        searchPlaceholder: 'Search Arc, character, Kanji...',
        heroineFilterLabel: 'Filter by Arc Heroine',
        allHeroines: 'All Arc Heroines',
        allSagas: 'All Sagas',
        emptyTitle: 'No matching Story Arcs found',
        emptyDesc: 'Try clearing the heroine filter or switching back to all Sagas.',
        resetFilters: 'Reset Filters',
        completedLabel: 'Completed',
        watchingLabel: 'Watching',
        watchedBadge: 'Watched',
        watchBtn: 'Watch',
      },
      player: {
        backToLibrary: 'Back to Library',
        deliverySigned: 'R2 Signed URL (4h)',
        deliveryPublic: 'R2 Public CDN',
        deliveryLocal: 'Local Sample Stream (HLS/MP4)',
        loadingStream: 'Initializing stream...',
        switchToMp4: 'Switch to Direct MP4',
        resumeFrom: 'Resume from',
        jumpTo: 'Seek',
        dismiss: 'Dismiss',
        play: 'Play',
        pause: 'Pause',
        stepBackTitle: 'Step back 1 frame (Key ,)',
        stepFwdTitle: 'Step forward 1 frame (Key .)',
        skipOp: 'Skip OP',
        skipEd: 'Skip ED',
        skipOpEd: 'Skip OP/ED',
        subtitles: 'Subtitles',
        subOff: 'Off',
        subLangLabel: 'Language (.ass / .vtt from R2)',
        subSizeLabel: 'Subtitle Font Size',
        subOffsetLabel: 'Sync Offset',
        fullscreen: 'Fullscreen',
        theaterEnter: 'Theater Mode',
        theaterExit: 'Exit Theater Mode',
        markWatched: 'Mark as Watched',
        markedWatched: 'Marked Watched',
        synopsisTitle: 'Episode Synopsis',
        flashNoteTitle: '1/24s Flash Frame Notes (Keys , and .)',
        openingOfOrder: (name: string) => `Opening episode of ${name}`,
        prevPrefix: 'Previous',
        nextPrefix: 'Next',
        queueTitle: 'Auto-Next Queue',
        episodesUnit: 'episodes',
        nowPlaying: 'Now Playing',
        upNext: 'Up Next',
        speedLabel: 'Playback Speed',
        qualityLabel: 'Resolution & Protocol',
      },
      admin: {
        zoneTag: 'R2 Admin Zone',
        setupTitle: 'First-Run Admin Password Setup',
        loginTitle: 'Unlock Admin R2 Studio',
        setupDesc:
          'ADMIN_SECRET is not set in environment variables. Create a server admin password to unlock Cloudflare R2 Multipart Uploads.',
        loginDesc:
          'Enter your admin password (ADMIN_SECRET or claimed passcode) to authorize Presigned PUT URLs.',
        passwordLabel: 'Admin Password',
        passwordPlaceholder: 'Minimum 6 characters...',
        confirmLabel: 'Confirm Password',
        confirmPlaceholder: 'Re-enter password...',
        unlockBtn: 'Unlock R2 Studio',
        saveUnlockBtn: 'Save Password & Unlock',
        verifying: 'Verifying...',
        studioTag: 'Cloudflare R2 Studio',
        studioTitle: 'Multipart Upload & Episode Sync',
        viewCors: 'View CORS Guide',
        lockSession: 'Lock Session',
        statusApi: 'R2 S3 API Status',
        statusConnected: 'Connected via Environment',
        statusNotSet: 'Missing R2 Keys (.env)',
        statusBucket: 'R2 Bucket',
        statusDomain: 'Custom Domain CDN',
        statusNoDomain: 'Unset (Using Signed URLs)',
        statusMode: 'Delivery Mode',
        uploadTag: 'Direct Browser → Cloudflare R2',
        uploadTitle: 'Multipart Upload (.mp4 / HLS .m3u8 + .ts / .ass / .vtt)',
        prefixLabel: 'Target Bucket Prefix (Object Key Prefix)',
        pickFiles: 'Select files (.mp4, .ass, .vtt)',
        pickFolder: 'Select HLS folder (.m3u8 + .ts)',
        uploadBtn: (n: number) => `Upload ${n} file(s) to R2 via Presigned URL`,
        uploadingBtn: 'Uploading to Cloudflare R2...',
        mappingTag: 'Map Object Keys to Episode',
        mappingTitle: 'Episode R2 Key Configuration',
        selectEp: 'Select Episode',
        hlsKeyLabel: 'R2 HLS Manifest Key (.m3u8)',
        mp4KeyLabel: 'R2 MP4 Direct Key (.mp4)',
        subLang: 'Subtitle Language',
        subFmt: 'Format',
        subKey: 'R2 Subtitle Key',
        saveMapping: 'Save Episode Mapping',
        mappingSaved: 'Episode R2 paths updated successfully.',
      },
      guide: {
        tag: 'Distribution Infrastructure Guide',
        title: 'Cloudflare R2 & CORS Setup',
        backHome: 'Back to Library',
        mode1Tag: 'Mode 01 · Signed URL (Hotlink Protection)',
        mode1Title: '4-Hour Presigned URLs',
        mode1Desc:
          'Each playback request calls /api/stream/[episodeId] to sign temporary GetObjectCommand URLs for HLS/MP4 and .ass/.vtt tracks while keeping the R2 bucket completely private.',
        mode2Tag: 'Mode 02 · Public Custom Domain CDN',
        mode2Title: 'Cloudflare CDN Edge Caching',
        mode2Desc:
          'Attach a custom domain to your R2 Bucket and set R2_STREAM_MODE=public to leverage zero-egress Cloudflare CDN edge caching for .ts segments.',
        corsTitle: '1. R2 Bucket CORS Policy (Settings → CORS Policy)',
        corsDesc:
          'Required for HTTP Range Requests (MP4 seeking), hls.js playback, .ass/.vtt subtitle loading, and Multipart PUT uploads from /admin.',
        copyJson: 'Copy JSON',
        copied: 'Copied',
        envTitle: '2. Server Environment Variables (.env.example)',
        copyEnv: 'Copy .env',
      },
      footer: {
        tagline: 'Dedicated Monogatari Series Archive · Powered by Cloudflare R2',
        r2Link: 'R2 & CORS Setup',
        adminLink: 'Admin Upload',
      },
    };
  }

  return {
    brand: 'Something about Monogatari',
    nav: {
      library: 'Thư viện',
      watchOrder: 'Thứ tự xem',
      r2Config: 'Cấu hình R2',
      admin: 'Quản trị',
      player: 'Trình phát',
      startWatching: 'Bắt đầu xem',
      continueWatching: 'Xem tiếp',
    },
    langSwitch: {
      label: 'Ngôn ngữ',
      vi: 'Tiếng Việt',
      en: 'English',
    },
    hero: {
      openingTag: 'Khởi đầu số 01',
      narrator: 'Nhân vật dẫn chuyện',
      arcHeroine: 'Nữ chính Arc',
      playBtn: 'Phát',
      r2ArchBtn: 'Kiến trúc Cloudflare R2',
      statArcs: 'Tổng số Story Arc',
      statArcsVal: (arcs: number, eps: number) => `${arcs} Arc · ${eps} Tập mẫu`,
      statOrder: 'Thứ tự đang kích hoạt',
      statProgress: 'Tiến độ lưu trữ',
      statProgressVal: (done: number, total: number) => `${done}/${total} Đã xem`,
      statDelivery: 'Phân phối luồng R2',
      deliveryPublic: 'CDN Công khai',
      deliverySigned: 'Signed URL 4h',
      deliveryLocal: 'HLS / MP4 Cục bộ',
    },
    orderSection: {
      kicker: 'Hệ thống điều hướng cốt truyện',
      title: 'Bộ chuyển đổi Thứ tự xem',
      autoNextTitle: 'Thứ tự phát Auto-Next',
      active: 'Đang kích hoạt',
      select: 'Chọn',
    },
    catalog: {
      kickerPrefix: 'Danh mục theo',
      title: 'Lưu trữ Saga · Installment · Arc',
      searchLabel: 'Tìm kiếm Arc hoặc nhân vật',
      searchPlaceholder: 'Tìm Arc, nhân vật, Kanji...',
      heroineFilterLabel: 'Lọc theo Nữ chính của Arc',
      allHeroines: 'Mọi nữ chính Arc',
      allSagas: 'Tất cả Saga',
      emptyTitle: 'Không tìm thấy Story Arc phù hợp',
      emptyDesc: 'Thử xóa bộ lọc nữ chính hoặc chuyển về toàn bộ Saga.',
      resetFilters: 'Đặt lại bộ lọc',
      completedLabel: 'Hoàn thành',
      watchingLabel: 'Đang xem',
      watchedBadge: 'Đã xem',
      watchBtn: 'Xem',
    },
    player: {
      backToLibrary: 'Quay lại Thư viện',
      deliverySigned: 'R2 Signed URL (4h)',
      deliveryPublic: 'R2 Public CDN',
      deliveryLocal: 'Luồng mẫu cục bộ (HLS/MP4)',
      loadingStream: 'Đang khởi tạo luồng phát...',
      switchToMp4: 'Chuyển sang MP4 trực tiếp',
      resumeFrom: 'Tiếp tục từ',
      jumpTo: 'Tua tới',
      dismiss: 'Bỏ qua',
      play: 'Phát',
      pause: 'Tạm dừng',
      stepBackTitle: 'Lùi 1 khung hình (Phím ,)',
      stepFwdTitle: 'Tiến 1 khung hình (Phím .)',
      skipOp: 'Bỏ qua OP',
      skipEd: 'Bỏ qua ED',
      skipOpEd: 'Skip OP/ED',
      subtitles: 'Phụ đề',
      subOff: 'Tắt',
      subLangLabel: 'Ngôn ngữ (.ass / .vtt từ R2)',
      subSizeLabel: 'Cỡ chữ phụ đề',
      subOffsetLabel: 'Độ trễ đồng bộ',
      fullscreen: 'Toàn màn hình',
      theaterEnter: 'Chế độ rạp hát',
      theaterExit: 'Thoát chế độ rạp hát',
      markWatched: 'Đánh dấu đã xem',
      markedWatched: 'Đã đánh dấu xem xong',
      synopsisTitle: 'Nội dung tập phim',
      flashNoteTitle: 'Ghi chú Flash Frame 1/24s (Phím , và .)',
      openingOfOrder: (name: string) => `Tập mở đầu của thứ tự ${name}`,
      prevPrefix: 'Trước',
      nextPrefix: 'Tiếp theo',
      queueTitle: 'Hàng đợi Auto-Next',
      episodesUnit: 'tập',
      nowPlaying: 'Đang phát',
      upNext: 'Tiếp theo',
      speedLabel: 'Tốc độ phát',
      qualityLabel: 'Độ phân giải và giao thức',
    },
    admin: {
      zoneTag: 'Khu vực quản trị R2',
      setupTitle: 'Thiết lập mật khẩu quản trị lần đầu',
      loginTitle: 'Đăng nhập Studio Quản trị',
      setupDesc:
        'Biến môi trường ADMIN_SECRET chưa được đặt. Hãy tạo mật khẩu quản trị máy chủ để mở khóa trình tải lên Multipart lên Cloudflare R2.',
      loginDesc:
        'Nhập mật khẩu quản trị (ADMIN_SECRET hoặc mật khẩu đã thiết lập) để cấp quyền ký Presigned PUT URLs.',
      passwordLabel: 'Mật khẩu quản trị',
      passwordPlaceholder: 'Nhập tối thiểu 6 ký tự...',
      confirmLabel: 'Xác nhận mật khẩu',
      confirmPlaceholder: 'Nhập lại mật khẩu...',
      unlockBtn: 'Mở khóa Studio R2',
      saveUnlockBtn: 'Lưu mật khẩu & Mở khóa',
      verifying: 'Đang xác thực...',
      studioTag: 'Cloudflare R2 Studio',
      studioTitle: 'Tải lên Multipart & Đồng bộ Tập phim',
      viewCors: 'Xem hướng dẫn CORS',
      lockSession: 'Khóa phiên',
      statusApi: 'Trạng thái S3 API R2',
      statusConnected: 'Đã kết nối biến môi trường',
      statusNotSet: 'Chưa cấu hình khóa R2 (.env)',
      statusBucket: 'Bucket R2',
      statusDomain: 'Custom Domain CDN',
      statusNoDomain: 'Chưa gắn (dùng Signed URL)',
      statusMode: 'Chế độ phân phối',
      uploadTag: 'Tải lên trực tiếp trình duyệt → Cloudflare R2',
      uploadTitle: 'Multipart Upload (.mp4 / HLS .m3u8 + .ts / .ass / .vtt)',
      prefixLabel: 'Thư mục đích trên Bucket R2 (Object Key Prefix)',
      pickFiles: 'Chọn nhiều tệp (.mp4, .ass, .vtt)',
      pickFolder: 'Chọn thư mục HLS (.m3u8 + .ts)',
      uploadBtn: (n: number) => `Tải ${n} tệp lên R2 qua Presigned URL`,
      uploadingBtn: 'Đang tải lên Cloudflare R2...',
      mappingTag: 'Ánh xạ Object Key vào Tập phim',
      mappingTitle: 'Cấu hình R2 Key cho Tập phim',
      selectEp: 'Chọn tập phim',
      hlsKeyLabel: 'R2 HLS Manifest Key (.m3u8)',
      mp4KeyLabel: 'R2 MP4 Direct Key (.mp4)',
      subLang: 'Ngôn ngữ phụ đề',
      subFmt: 'Định dạng',
      subKey: 'R2 Subtitle Key',
      saveMapping: 'Lưu mapping tập phim',
      mappingSaved: 'Đã cập nhật đường dẫn R2 cho tập phim.',
    },
    guide: {
      tag: 'Hướng dẫn hạ tầng phân phối',
      title: 'Cấu hình Cloudflare R2 & CORS',
      backHome: 'Quay lại Thư viện',
      mode1Tag: 'Chế độ 01 · Signed URL (Chống hotlink)',
      mode1Title: 'Presigned URL thời hạn 4 giờ',
      mode1Desc:
        'Mỗi lần mở tập phim, API /api/stream/[episodeId] ký tạm thời liên kết GetObjectCommand cho luồng HLS/MP4 và phụ đề .ass / .vtt. Bucket R2 giữ nguyên trạng thái riêng tư hoàn toàn.',
      mode2Tag: 'Chế độ 02 · Public Custom Domain CDN',
      mode2Title: 'Cloudflare CDN Edge Caching',
      mode2Desc:
        'Gắn tên miền riêng vào R2 Bucket và đặt R2_STREAM_MODE=public để tận dụng băng thông egress miễn phí của Cloudflare cùng bộ nhớ đệm biên toàn cầu cho các phân đoạn .ts.',
      corsTitle: '1. Chính sách CORS trên R2 Bucket (Settings → CORS Policy)',
      corsDesc:
        'Bắt buộc cho HTTP Range Requests (tua video MP4), hls.js, tải phụ đề .ass/.vtt và Multipart PUT từ /admin.',
      copyJson: 'Sao chép JSON',
      copied: 'Đã sao chép',
      envTitle: '2. Biến môi trường máy chủ (.env.example)',
      copyEnv: 'Sao chép .env',
    },
    footer: {
      tagline: 'Lưu trữ độc bản Monogatari Series · Phát trực tuyến qua Cloudflare R2',
      r2Link: 'Cấu hình R2 & CORS',
      adminLink: 'Quản trị tải lên',
    },
  };
}
