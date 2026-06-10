import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileJson, AlertCircle, CheckCircle, ArrowLeft, Music } from 'lucide-react';
import { validateChart, parseChart } from '@/game/chartParser';
import { ChartData } from '@/game/types';

const PHIGROS_IMAGES = [
  '000AinSophAur.Yumeji.png',
  '996.李化禹.png',
  'ATHAZA.LeaF.png',
  'AbsoluTedisoRdeR.AcuteDisarray.png',
  'Adastraperaspera.RabbitHouse.png',
  'AfterDawn.S9ryne.png',
  'Ajourneytothemoonlight.Yesod.png',
  'Aleph0.LeaF.png',
  'Aliceinaxxxxxxxx.Nagiha.png',
  'AnotherMe.DAAN.png',
  'AnotherMe.NeutralMoon.png',
  'AnotherRound.JustinDai.png',
  'Antithese.Blacklolita.png',
  'Aphasia.闫东炜.png',
  'AphroditesChildshortver.RUQOA.png',
  'Apocalypse.アリスシャッハと魔法の楽団.png',
  'Apocalyptic.ZClaxxSumaiLight.png',
  'Archidoxen.Se_IRA.png',
  'Ark.kanoryo.png',
  'Arkhei.SeraAmagi.png',
  'ArtificialExistence.JunKuroda.png',
  'AvataarReincarnationofKalpa.ScarletteakaCrYmson.png',
  'Aventyr.GrandThawRigelTheatre.png',
  'BANGINGSTRIKE.DewPleiades.png',
  'BRAINHACKER.SOMON.png',
  'BelieveLightfeat果丸哒呦.ScalerMestie果丸哒呦.png',
  'BetterGraphicAnimation.ルゼ.png',
  'Bitterblossom.imvi.png',
  'Bloom.targ麻团qwq.png',
  'BonusTime.MegaloPaleWhite.png',
  'Bougainvillea.Jade.png',
  'BoundedQuietude.FiniteLimitvsSiLiS.png',
  'BraveNotes.TurquoiseDRIVENota.png',
  'BreakOver.Kforest.png',
  'BreakThroughTheBarrier.lixound.png',
  'BrokenSky.JungoMAX3feat刘佳宜Snow幻影刃shadow.png',
  'Burn.NceS.png',
  'CROSSSOUL.HyuNfeatSyepias.png',
  'Cereris.SunsetRayNceS.png',
  'CervelleConnexion.SCTL.png',
  'Chronologika.Hundotte.png',
  'Chronomia.Lime.png',
  'ChronosCollapseLaCampanella.SunsetRay.png',
  'Chronostasis.黒皇帝.png',
  'Cipher20.TetrajectoryfeatCtymax.png',
  'ClassMemories.AntistarfeatCtymax.png',
  'ClockParadox.WyvernP.png',
  'ColorfulDays.P4koofeatつゆり花鈴.png',
  'CometFeat符白牙.CNHKSS.png',
  'ComputeItWithSomeDevilishAlcoholicSteampunkEngines.かめりあ.png',
  'Concvssion.Halv.png',
  'CraveWave.LandRoot.png',
  'Credits.Frums.png',
  'CrushBETA.shadow_bling.png',
  'Cthugha.USAO.png',
  'Cuvism.Fl00tvsHalv.png',
  'DESTRUCTION321.Normal1zervsBrokenNerdz.png',
  'DancewithSilence.かめりあ.png',
  'Dash.小红Akane李祥辉.png',
  'DataErr0r.Cosmograph.png',
  'DeadSoul.SoundSouler.png',
  'Demiurge.Rabpit.png',
  'Demonkin.ForgedReigns.png',
  'DerRichter.Ωμεγα.png',
  'DevIAtiOnshortver.polysha.png',
  'Devotion.Connexio.png',
  'DiamondDust.MasahiroGodspeedAoki.png',
  'DiamondEyes.SYNTHETIC.png',
  'Disorder.HyuNfeatYURI.png',
  'Dlyrotz.Likey.png',
  'DontNeverAround.HAMA.png',
  'Doppelganger.LeaF.png',
  'Dreamland.z1onkyrrin.png',
  'DropIt.Asuka.png',
  'ENERGYSYNERGYMATRIX.Tanchiky.png',
  'ERABYECONNEC10N.かめりあ.png',
  'ElCondorPasaPhigrosEdit.PlasticFruits.png',
  'Electron.ElousFZ.png',
  'Eltaw.Fl00t.png',
  'Elúltimobaile.Θ.png',
  'EndMe.ZxNXasDelaina.png',
  'EnginexStartmelodymix.CrossingSound.png',
  'EradicationCatastrophe.NceS.png',
  'FULiAUTOBUSTER.MYUKKE.png',
  'FULiAUTOSHOOTER.MYUKKE.png',
  'Feast远东之宴.茶鸣拾贰律.png',
  'FinalStep.Lime.png',
  'FindMe.Kforest.png',
  'FixationsTowardtheStars.Foodbot.png',
  'FlutterEcho.Cansol.png',
  'FracturedAngel.DJRaisei.png',
  'FreakyUndulationsNobleKnightsofTune.JehezukielKURORAK.png',
  'FrozenHeart.A39沙包P.png',
  'FutureMind.RayNauticaRekuMochizuki.png',
  'GOODBOUNCE.EBIMAYO.png',
  'GOODFORTUNE.EBIMAYO.png',
  'GOODRAGE.EBIMAYO.png',
  'GOODTEK.EBIMAYO.png',
  'GOODWORLD.EBIMAYO.png',
  'GVNGlitterVomitusandNeon.SaltySaltUnfold33.png',
  'GetBack.CAP3.png',
  'GetReady.iF.png',
  'Glaciaxion.SunsetRay.png',
  'Grimheart.Puru.png',
  'HAZARD.Limpid.png',
  'HardcoreKwaya.EnFr.png',
  'Helios.NOABotaNya.png',
  'HorizonBlue.NothingButRequiemfeatAikapinChiyoko.png',
  'HumaN.SOTUI.png',
  'IMustSayNo.TangJuan.png',
  'INFiNiTEENERZYOverdoze.RekuMochizuki.png',
  'Igallta.SeURa.png',
  'IndelibleScar.Noah.png',
  'InfinityHeaven.HyuN.png',
  'Initialize.iF.png',
  'InvertedWorld.ARForest.png',
  'JourneywithYou.Iris.png',
  'JunXionBetweenLifeAndDeathVIPMix.1N6Fs.png',
  'KIZUNAResolution.TAG.png',
  'KMoeVIP.ZxNX.png',
  'Kerberos.Zris.png',
  'Khalid.Dolphin.png',
  'KhronostasisKatharsis.Halv.png',
  'KirakiraNoelStory.RekuMochizuki.png',
  'Komplexe.雄之助featSennzai.png',
  'LabyrinthinKowloonWalledWorld.かめりあ.png',
  'LeaveAllBehind.rider.png',
  'Letempsperdu.Daison.png',
  'Luminescence.米虾Fomiki初云CLoudie.png',
  'Luminescent.Daison.png',
  'LuminousEntitiesLostHeart.NormalMfeatUsagiDenki.png',
  'Lyrith迷宮リリス.ユメミド.png',
  'MARENOL.LeaF.png',
  'MOBILYS.Dachs.png',
  'MagentaPotion.EmoCo.png',
  'ManifoldHypothesis.cybermisofeattigerlily.png',
  'MiracleForestVIPMix.Rinthlive.png',
  'NOONEYESMAN.MYUKKE.png',
  'NOx.Juggernaut.png',
  'NYA.FLuoRiTe姜米條.png',
  'NextTime.SaMZIng.png',
  'Nhelv.Silentroom.png',
  'NickofTime.P4koo.png',
  'NightTheater.わかどり.png',
  'NonMelodicRagezMUGEdit.Normal1zer.png',
  'NowIsTheTimeDoIt.RoyMikelate.png',
  'OnAndOn.ETIAfeatJenga.png',
  'Originally.SNKSMizku.png',
  'Orthodox.tokiwa.png',
  'PANICPARADISE.DJSHIONY.png',
  'PRAGMATISMRESURRECTION.Laur.png',
  'PRAW.Bluewind.png',
  'Palescreen.WyvernPfeatMadol.png',
  'ParallelRetrogressionGameVer.Tetrajectory.png',
  'PixelRebelz.Normal1zer.png',
  'PoisonANDORAffection.LeaF.png',
  'Pontdessouvenirs.VeetaCrushvsitsufeatitsu.png',
  'Poseidon.1112vsStar.png',
  'Protoflicker.Silentroom.png',
  'QZKagoRequiem.tpazolite.png',
  'QuantumHyperspace.D_AAN.png',
  'RESSiSTANCE.ぐるたみん.png',
  'RIPPER.Friedwav.png',
  'Radiance.Nhato.png',
  'RainyHeart.BelieverInYou阿卡姆巫师.png',
  'RainySeason.AbyssIdols.png',
  'Ramification.rareguyReina.png',
  'Random.SobremSilentroom.png',
  'ReEndofaDream.umavsモリモリあつし.png',
  'Re_NascencePsystyleVer.Rinth_live.png',
  'Realms.HinkikAHimitsu.png',
  'Rebirth.ああああ.png',
  'Reimei.影虎.png',
  'Resolver.Gomadare.png',
  'Retribution.nmyKryexe.png',
  'RetributionCycleofRedemption.ArdolfvsDaily天利.png',
  'Rrharil.TeamGrimoire.png',
  'RubbishSorting.CtymaxvsNceS.png',
  'SATELLITE.かめりあ.png',
  'SIGMA.Kryexe.png',
  'SURREALISM.Itsuki.png',
  'Schadenfreude.ZxNX.png',
  'SecretIllumination.Yooh.png',
  'Sein.朔Apo11oprogramvsお月さま交響曲ftkuroa荒巻.png',
  'Shadow.SumaiLightvs姜米條.png',
  'Shelter.MeatyRabbitNceS.png',
  'ShineAfter.ADeanJocularACE.png',
  'SilenceisGoldenSpeechisGolden.NIWASHI.png',
  'SnowDesert.WyvernP.png',
  'SolaggyfeatUzumaki.ShrimpCatsはぁち後藤涼輔.png',
  'SparkleNewLife.rider.png',
  'Spasmodic.姜米條颶風元力上人.png',
  'SpeedUp.DarTokki.png',
  'Spotlight.Ardolf.png',
  'StardustRAY.kanonevsBlackY.png',
  'Starduster.Quree.png',
  'Stasis.Maozon.png',
  'SultanRage.MonstDeath.png',
  'SwingSkipDrop.ミハイル.png',
  'TECHNOPOLIS2085.PRASTIKDANCEFLOOR.png',
  'TemporalShifting.LureRabbitVC.png',
  'TheChariotREVIIVAL.Attoclef.png',
  'TheMountainEater.PaulBazooka.png',
  'Thrashforce.KAHvsE0ri4.png',
  'TimetoNightSkyfeatLeeYuJin.HyuNKLYDIX.png',
  'Trane.MALVA.png',
  'TriumphRegret.typeMARS.png',
  'Trojan.litmus.png',
  'UnorthodoxThoughts.Joulez.png',
  'Upshift.Iriss-Frantzz.png',
  'WATER.A39沙包P.png',
  'Wavetapper.Frums.png',
  'Wintercube.CtymaxfeatNceS.png',
  'WithYou.Cashew.png',
  'XING.ginkiha.png',
  'Xenolith.Tatsh.png',
  'Xepion.Acotto.png',
  'YouaretheMiserable.tpazolite.png',
  'atruthseekerCommunicationwithUtopiawillbelost.kuro.png',
  'bye.DingerBox.png',
  'cryout.JuE.png',
  'csqn.Aoi.png',
  'dBdoll.YUESTEVENuen.png',
  'energytrixxx.KAH.png',
  'iLArtifact.Link0.png',
  'inferior.姜米條.png',
  'lifeflashesbeforeweebeyes.BilliumMoto.png',
  'mechanted.rareguy.png',
  'microwav.dandeless.png',
  'modulus.PTB10.png',
  'opia.rN.png',
  'parsey.siqlo.png',
  'slips.rintarosoma.png',
  'valorstarcross.LundyvsWyvren.png',
  'volcanic.DETROakaルゼ.png',
  'いざ参ります.Uskefeat棗いつき.png',
  'ぱぴぷぴぷぴぱ.ころねぽちWith立秋.png',
  'もぺもぺ.LeaF.png',
  'アンビバレンス.すりぃ相沢.png',
  'インフェルノシティ.Ponchifeatはぁち.png',
  'インマイマインド.レシオP.png',
  'ジングルベルJingleBell.A39沙包P.png',
  'ストレイソウルアラウンド.みーに.png',
  'ニライカナイNiraicA_naiMix.roopfromSTR.png',
  '万吨匿名信.闫东炜.png',
  '云女孩.符白牙SiYFics.png',
  '今天不是明天.PIKASONICfeat兰音Reine.png',
  '光.姜米條.png',
  '千紫万紅.r0yvsWABI.png',
  '双重间谍DoubleAgent.WAVAV.png',
  '君往何处QuoVadis.M2U.png',
  '大和撫子WildDances.adapatorvsDRIVE.png',
  '宇宙残骸少女CosmicDustyGirl.辻原一郎.png',
  '尊師TheGuru.rider.png',
  '幻影鬼魅PLEASE.R300K.png',
  '幽世桔梗.Capchiifeatまるもこ.png',
  '开心病.闫东炜.png',
  '心の記憶.A39沙包P.png',
  '心之所向.姜米條.png',
  '明鏡烈火.MUEvsRekuMochizuki.png',
  '暗夜苏醒REANIMATE.Warak.png',
  '月下缭乱.月見静華vsLUNARiUM.png',
  '月詠に鳴る.Feryquitousfeat藍月なくる.png',
  '望影の方舟Six.SeURa.png',
  '桜樹街道.kozatosnow.png',
  '混乱Confusion.OnlyMyBlackScore.png',
  '游园地.椒盐菠萝.png',
  '狂喜蘭舞.LeaF.png',
  '瓷岁.茶鸣拾贰律.png',
  '白と黒のバケモノ.テヅカ.png',
  '百鬼夜行.SaladSavior.png',
  '盏茗.茶鸣拾贰律.png',
  '祈-我ら神祖と共に歩む者なり-.光吉猛修VS穴山大輔VSKaiVS水野健治VS大国奏音.png',
  '神話.PicaM2U.png',
  '聖夜讃歌.A39沙包P.png',
  '華灯爱.闫东炜.png',
  '萤火虫の怨.闫东炜.png',
  '蝎虎天体Lacertid.CreamvsDaily天利.png',
  '贝多芬祝福BeethovenBlessing.Nauts.png',
  '重生.姜米條.png',
];

const getImageForSong = (songName: string) => {
  let hash = 0;
  for (let i = 0; i < songName.length; i++) {
    hash = songName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PHIGROS_IMAGES.length;
  return `/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/${PHIGROS_IMAGES[index]}`;
};

export default function Import() {
  const navigate = useNavigate();
  const chartFileRef = useRef<HTMLInputElement>(null);
  const audioFileRef = useRef<HTMLInputElement>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chartFileName, setChartFileName] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string | null>(null);

  const handleChartFile = (file: File) => {
    setChartFileName(file.name);
    setError(null);
    setChartData(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const json = JSON.parse(text);
        const validation = validateChart(json);
        if (!validation.valid) {
          setError(validation.errors.join('\n'));
          return;
        }
        const chart = parseChart(text);
        setChartData(chart);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        setError('JSON解析失败: ' + message);
      }
    };
    reader.readAsText(file);
  };

  const handleAudioFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'mp3' && ext !== 'wav') {
      setError('仅支持 .mp3 和 .wav 格式的音频');
      return;
    }
    setError(null);
    setAudioFile(file);
    setAudioFileName(file.name);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    for (const file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'json') {
        handleChartFile(file);
      } else if (ext === 'mp3' || ext === 'wav') {
        handleAudioFile(file);
      }
    }
  };

  const handlePlay = () => {
    if (!chartData) {
      setError('请先上传谱面文件');
      return;
    }
    if (!audioFile) {
      setError('请上传音频文件');
      return;
    }
    sessionStorage.setItem('custom-chart', JSON.stringify(chartData));
    const audioUrl = URL.createObjectURL(audioFile);
    sessionStorage.setItem('custom-audio-url', audioUrl);
    navigate(`/play/custom/${chartData.meta.difficulty}`);
  };

  const handleSaveToCustom = () => {
    if (!chartData || !audioFile) {
      setError('请先上传谱面文件和音频文件');
      return;
    }

    const audioUrl = URL.createObjectURL(audioFile);
    const songId = chartData.meta.songName.toLowerCase().replace(/\s+/g, '-');
    const coverImage = getImageForSong(chartData.meta.songName);

    const existing = localStorage.getItem('custom-songs');
    const songs = existing ? JSON.parse(existing) : [];

    const customSong = {
      id: songId,
      name: chartData.meta.songName,
      artist: chartData.meta.artist,
      bpm: chartData.meta.bpm,
      coverImage: coverImage,
      coverColor: '#FFD700',
      difficulties: [
        { 
          difficulty: chartData.meta.difficulty, 
          level: chartData.meta.level,
          chartData: chartData,
          audioUrl: audioUrl,
        },
      ],
      audioFileName: audioFileName,
    };

    const existingSong = songs.find(
       (song: any) => song.name.toLowerCase() === customSong.name.toLowerCase()
     );

     if (existingSong) {
       const hasSameDifficulty = existingSong.difficulties.some(
         (d: any) => d.difficulty === customSong.difficulties[0].difficulty
       );
       
       if (hasSameDifficulty) {
         setError(`这首歌曲的 ${customSong.difficulties[0].difficulty} 难度已经在你的曲库中了！`);
         return;
       }

       existingSong.difficulties.push({
         difficulty: chartData.meta.difficulty,
         level: chartData.meta.level,
         chartData: chartData,
         audioUrl: audioUrl,
       });
       localStorage.setItem('custom-songs', JSON.stringify(songs));

       sessionStorage.setItem('custom-chart', JSON.stringify(chartData));
       sessionStorage.setItem('custom-audio-url', audioUrl);
       navigate(`/play/custom/${chartData.meta.difficulty}`);
       return;
     }

    songs.push(customSong);
    localStorage.setItem('custom-songs', JSON.stringify(songs));

    sessionStorage.setItem('custom-chart', JSON.stringify(chartData));
    sessionStorage.setItem('custom-audio-url', audioUrl);
    navigate(`/play/custom/${chartData.meta.difficulty}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] px-6 py-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Exo, sans-serif' }}>
            导入谱面
          </h1>
        </div>

        {/* Drop zone for both files */}
        <div
          className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-white/20 transition-all cursor-pointer mb-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <Upload size={48} className="mx-auto text-white/50 mb-4" />
          <p className="text-white/75 mb-2 font-medium">拖拽谱面(.json)和音频(.mp3/.wav)到此处</p>
          <p className="text-white/60 text-sm font-medium">或分别点击下方上传按钮</p>
        </div>

        {/* Chart upload */}
        <div className="mb-4">
          <div
            className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-white/20 transition-all cursor-pointer"
            onClick={() => chartFileRef.current?.click()}
          >
            <FileJson size={40} className="mx-auto text-white/50 mb-3" />
            <p className="text-white/75 mb-1 font-medium">上传谱面文件</p>
            <p className="text-white/60 text-xs font-medium">.json 格式</p>
            <input
              ref={chartFileRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleChartFile(file);
              }}
            />
          </div>
          {/* Chart file info */}
          {chartFileName && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 mt-2">
              <FileJson size={18} className="text-white/70" />
              <span className="flex-1 text-sm truncate">{chartFileName}</span>
              {chartData ? (
                <CheckCircle size={18} className="text-green-400" />
              ) : (
                <AlertCircle size={18} className="text-red-400" />
              )}
            </div>
          )}
        </div>

        {/* Audio upload */}
        <div className="mb-4">
          <div
            className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-white/20 transition-all cursor-pointer"
            onClick={() => audioFileRef.current?.click()}
          >
            <Music size={40} className="mx-auto text-white/50 mb-3" />
            <p className="text-white/75 mb-1 font-medium">上传音频文件</p>
            <p className="text-white/60 text-xs font-medium">.mp3 / .wav 格式</p>
            <input
              ref={audioFileRef}
              type="file"
              accept=".mp3,.wav"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleAudioFile(file);
              }}
            />
          </div>
          {/* Audio file info */}
          {audioFileName && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 mt-2">
              <Music size={18} className="text-white/70" />
              <span className="flex-1 text-sm truncate">{audioFileName}</span>
              {audioFile && <CheckCircle size={18} className="text-green-400" />}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
              <pre className="text-sm text-red-300 whitespace-pre-wrap">{error}</pre>
            </div>
          </div>
        )}

        {/* Chart preview */}
        {chartData && (
          <div className="p-4 rounded-lg bg-white/5 border border-white/10 mb-6">
            <h3 className="font-semibold mb-2">{chartData.meta.songName}</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-white/70 font-medium">
              <span>艺术家: {chartData.meta.artist}</span>
              <span>BPM: {chartData.meta.bpm}</span>
              <span>难度: {chartData.meta.difficulty} {chartData.meta.level}</span>
              <span>谱师: {chartData.meta.chartAuthor}</span>
              <span>判定线: {chartData.judgeLines.length}</span>
              <span>音符数: {chartData.judgeLines.reduce((s, l) => s + l.notes.length, 0)}</span>
            </div>
          </div>
        )}

        {/* Play buttons */}
        {chartData && audioFile && (
          <div className="space-y-3">
            <button
              onClick={handlePlay}
              className="w-full py-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-all font-bold text-lg"
            >
              开始游玩
            </button>
            <button
              onClick={handleSaveToCustom}
              className="w-full py-4 rounded-lg bg-yellow-600 hover:bg-yellow-500 transition-all font-bold text-lg flex items-center justify-center gap-2"
            >
              💾 保存到自建章节
            </button>
          </div>
        )}
        {chartData && !audioFile && (
          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="text-yellow-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-yellow-300">请上传音频文件后再开始游玩</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
