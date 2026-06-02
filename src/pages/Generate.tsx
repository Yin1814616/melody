import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  Music,
  Wand2,
  Play,
  Download,
  AlertCircle,
  Layers,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { ChartData, Difficulty } from '@/game/types';

const API_BASE = 'http://localhost:8000';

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

type Stage = 'upload' | 'generating' | 'done';

const DIFFICULTIES: Difficulty[] = ['EZ', 'HD', 'IN', 'AT'];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  EZ: '#4ade80',
  HD: '#60a5fa',
  IN: '#f472b6',
  AT: '#fb923c',
};

const DIFFICULTY_DEFAULT_LEVELS: Record<Difficulty, number> = {
  EZ: 4,
  HD: 8,
  IN: 12,
  AT: 15,
};

export default function Generate() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<Stage>('upload');
  const [audioFiles, setAudioFiles] = useState<File[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [songName, setSongName] = useState('');
  const [artist, setArtist] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('HD');
  const [level, setLevel] = useState(8);
  const [tapOnly, setTapOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [allCharts, setAllCharts] = useState<Record<Difficulty, ChartData> | null>(null);
  const [generatingStep, setGeneratingStep] = useState('');
  const [batchResults, setBatchResults] = useState<Record<number, { charts: Record<Difficulty, ChartData>; songName: string; artist: string }>>({});

  const handleFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      return ext === 'mp3' || ext === 'wav';
    });
    
    if (validFiles.length === 0) {
      setError('仅支持 .mp3 和 .wav 格式');
      return;
    }
    
    setError(null);
    setAudioFiles(prev => [...prev, ...validFiles]);
    if (!songName && validFiles[0]) {
      setSongName(validFiles[0].name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleFile = (file: File) => {
    handleFiles([file]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFiles(files);
  };

  const handleDifficultyChange = (d: Difficulty) => {
    setDifficulty(d);
    setLevel(DIFFICULTY_DEFAULT_LEVELS[d]);
  };

  const handleGenerate = async () => {
    if (audioFiles.length === 0) return;
    const audioFile = audioFiles[currentFileIndex];
    if (!audioFile) return;
    
    setError(null);
    setStage('generating');
    setAllCharts(null);

    try {
      setGeneratingStep('正在连接分析服务...');
      const health = await fetch(`${API_BASE}/health`).catch(() => null);
      if (!health || !health.ok) {
        throw new Error(
          '无法连接到分析服务。请先启动 Python 后端：\ncd melody-generator\npip install -r requirements.txt\nuvicorn main:app --reload'
        );
      }

      setGeneratingStep('正在上传音频文件...');
      const formData = new FormData();
      formData.append('audio', audioFile);
      formData.append('difficulty', difficulty);
      formData.append('level', String(level));
      formData.append('song_name', songName);
      formData.append('artist', artist);
      formData.append('tap_only', String(tapOnly));

      setGeneratingStep('正在分析音频节拍与频域...');
      const res = await fetch(`${API_BASE}/generate-chart`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(body.detail || `服务器错误 ${res.status}`);
      }

      setGeneratingStep('正在构建谱面...');
      const chart: ChartData = await res.json();
      setChartData(chart);
      setStage('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setStage('upload');
    }
  };

  const handleGenerateAll = async () => {
    if (audioFiles.length === 0) return;
    const audioFile = audioFiles[currentFileIndex];
    if (!audioFile) return;
    
    setError(null);
    setStage('generating');
    setAllCharts(null);

    try {
      setGeneratingStep('正在连接分析服务...');
      const health = await fetch(`${API_BASE}/health`).catch(() => null);
      if (!health || !health.ok) {
        throw new Error(
          '无法连接到分析服务。请先启动 Python 后端：\ncd melody-generator\npip install -r requirements.txt\nuvicorn main:app --reload'
        );
      }

      const difficulties: Difficulty[] = ['EZ', 'HD', 'IN', 'AT'];
      const results: Record<Difficulty, ChartData> = {} as Record<Difficulty, ChartData>;

      for (let i = 0; i < difficulties.length; i++) {
        const diff = difficulties[i];
        const diffLevel = DIFFICULTY_DEFAULT_LEVELS[diff];
        
        setGeneratingStep(`正在生成 ${diff} 难度... (${i + 1}/4)`);

        const formData = new FormData();
        formData.append('audio', audioFile);
        formData.append('difficulty', diff);
        formData.append('level', String(diffLevel));
        formData.append('song_name', songName || audioFile.name.replace(/\.[^.]+$/, ''));
        formData.append('artist', artist);
        formData.append('tap_only', String(tapOnly));

        const res = await fetch(`${API_BASE}/generate-chart`, {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({ detail: res.statusText }));
          throw new Error(body.detail || `服务器错误 ${res.status}`);
        }

        const chart: ChartData = await res.json();
        results[diff] = chart;
      }

      setGeneratingStep('正在构建谱面...');
      setAllCharts(results);
      setChartData(results['HD']);
      setStage('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setStage('upload');
    }
  };

  const handleBatchGenerateAll = async () => {
    if (audioFiles.length === 0) return;
    
    setError(null);
    setStage('generating');
    setBatchResults({});

    try {
      setGeneratingStep('正在连接分析服务...');
      const health = await fetch(`${API_BASE}/health`).catch(() => null);
      if (!health || !health.ok) {
        throw new Error(
          '无法连接到分析服务。请先启动 Python 后端：\ncd melody-generator\npip install -r requirements.txt\nuvicorn main:app --reload'
        );
      }

      const difficulties: Difficulty[] = ['EZ', 'HD', 'IN', 'AT'];
      const allResults: Record<number, { charts: Record<Difficulty, ChartData>; songName: string; artist: string }> = {};

      for (let fileIdx = 0; fileIdx < audioFiles.length; fileIdx++) {
        const audioFile = audioFiles[fileIdx];
        const currentSongName = fileIdx === currentFileIndex ? songName : audioFile.name.replace(/\.[^.]+$/, '');
        const currentArtist = fileIdx === currentFileIndex ? artist : '';
        
        setGeneratingStep(`正在处理文件 ${fileIdx + 1}/${audioFiles.length}：${audioFile.name}`);

        const fileResults: Record<Difficulty, ChartData> = {} as Record<Difficulty, ChartData>;

        for (let i = 0; i < difficulties.length; i++) {
          const diff = difficulties[i];
          const diffLevel = DIFFICULTY_DEFAULT_LEVELS[diff];
          
          setGeneratingStep(`正在处理 ${audioFile.name} - 生成 ${diff} 难度 (${i + 1}/4)`);

          const formData = new FormData();
          formData.append('audio', audioFile);
          formData.append('difficulty', diff);
          formData.append('level', String(diffLevel));
          formData.append('song_name', currentSongName);
          formData.append('artist', currentArtist);
          formData.append('tap_only', String(tapOnly));

          const res = await fetch(`${API_BASE}/generate-chart`, {
            method: 'POST',
            body: formData,
          });

          if (!res.ok) {
            const body = await res.json().catch(() => ({ detail: res.statusText }));
            throw new Error(`文件 ${audioFile.name} 生成失败：${body.detail || `服务器错误 ${res.status}`}`);
          }

          const chart: ChartData = await res.json();
          fileResults[diff] = chart;
        }

        allResults[fileIdx] = {
          charts: fileResults,
          songName: currentSongName,
          artist: currentArtist,
        };
      }

      setBatchResults(allResults);
      setGeneratingStep('所有文件处理完成！');
      
      const firstResult = Object.values(allResults)[0];
      if (firstResult) {
        const firstChart = Object.values(firstResult.charts)[0];
        if (firstChart) {
          setChartData(firstChart);
          setAllCharts(firstResult.charts);
        }
      }
      
      setStage('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setStage('upload');
    }
  };

  const handlePlay = () => {
    if (!chartData || audioFiles.length === 0) return;
    const audioFile = audioFiles[currentFileIndex];
    const audioUrl = URL.createObjectURL(audioFile);
    sessionStorage.setItem('custom-chart', JSON.stringify(chartData));
    sessionStorage.setItem('custom-audio-url', audioUrl);
    navigate(`/play/custom/${chartData.meta.difficulty}`);
  };

  const handleSaveToCustom = () => {
    if (!chartData) return;
    if (audioFiles.length === 0) return;
    const audioFile = audioFiles[currentFileIndex];
    if (!audioFile) return;

    const audioUrl = URL.createObjectURL(audioFile);
    const songId = chartData.meta.songName.toLowerCase().replace(/\s+/g, '-');
    const coverImage = getImageForSong(chartData.meta.songName);

    const existing = localStorage.getItem('custom-songs');
    const songs = existing ? JSON.parse(existing) : [];

    let customSong: any;
    
    if (allCharts) {
      customSong = {
        id: songId,
        name: chartData.meta.songName,
        artist: chartData.meta.artist,
        bpm: chartData.meta.bpm,
        coverImage: coverImage,
        coverColor: '#FFD700',
        difficulties: DIFFICULTIES.map(diff => ({
          difficulty: diff,
          level: DIFFICULTY_DEFAULT_LEVELS[diff],
          chartData: allCharts[diff],
          audioUrl: audioUrl,
        })),
        audioFileName: audioFile.name,
      };
    } else {
      customSong = {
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
        audioFileName: audioFile.name,
      };
    }

    const existingSong = songs.find(
       (song: any) => song.name.toLowerCase() === customSong.name.toLowerCase()
     );

     if (existingSong) {
       if (allCharts) {
         for (const diff of DIFFICULTIES) {
           const hasSameDifficulty = existingSong.difficulties.some(
             (d: any) => d.difficulty === diff
           );
           if (!hasSameDifficulty) {
             existingSong.difficulties.push({
               difficulty: diff,
               level: DIFFICULTY_DEFAULT_LEVELS[diff],
               chartData: allCharts[diff],
               audioUrl: audioUrl,
             });
           }
         }
       } else {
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
       }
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

  const handleBatchSaveToCustom = () => {
    if (Object.keys(batchResults).length === 0) return;

    const existing = localStorage.getItem('custom-songs');
    const songs = existing ? JSON.parse(existing) : [];

    let addedCount = 0;

    for (const [fileIdxStr, result] of Object.entries(batchResults)) {
      const fileIdx = parseInt(fileIdxStr);
      const audioFile = audioFiles[fileIdx];
      if (!audioFile) continue;

      const audioUrl = URL.createObjectURL(audioFile);
      const songId = result.songName.toLowerCase().replace(/\s+/g, '-');
      const coverImage = getImageForSong(result.songName);

      const firstChart = Object.values(result.charts)[0];
      if (!firstChart) continue;

      const customSong = {
        id: songId,
        name: result.songName,
        artist: result.artist,
        bpm: firstChart.meta.bpm,
        coverImage: coverImage,
        coverColor: '#FFD700',
        difficulties: DIFFICULTIES.map(diff => ({
          difficulty: diff,
          level: DIFFICULTY_DEFAULT_LEVELS[diff],
          chartData: result.charts[diff],
          audioUrl: audioUrl,
        })),
        audioFileName: audioFile.name,
      };

      const existingSong = songs.find(
        (song: any) => song.name.toLowerCase() === customSong.name.toLowerCase()
      );

      if (existingSong) {
        for (const diff of DIFFICULTIES) {
          const hasSameDifficulty = existingSong.difficulties.some(
            (d: any) => d.difficulty === diff
          );
          if (!hasSameDifficulty) {
            existingSong.difficulties.push({
              difficulty: diff,
              level: DIFFICULTY_DEFAULT_LEVELS[diff],
              chartData: result.charts[diff],
              audioUrl: audioUrl,
            });
          }
        }
      } else {
        songs.push(customSong);
        addedCount++;
      }
    }

    localStorage.setItem('custom-songs', JSON.stringify(songs));
    alert(`成功保存 ${addedCount} 首歌曲到自建章节！`);
    handleReset();
    navigate('/chapters');
  };

  const handleExport = () => {
    if (!chartData) return;
    
    if (allCharts) {
      for (const diff of DIFFICULTIES) {
        const chart = allCharts[diff];
        const blob = new Blob([JSON.stringify(chart, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${chart.meta.songName}-${diff}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } else {
      const blob = new Blob([JSON.stringify(chartData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${chartData.meta.songName}-${chartData.meta.difficulty}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleBatchExport = () => {
    if (Object.keys(batchResults).length === 0) return;

    for (const [fileIdxStr, result] of Object.entries(batchResults)) {
      const fileIdx = parseInt(fileIdxStr);
      const audioFile = audioFiles[fileIdx];
      if (!audioFile) continue;

      for (const diff of DIFFICULTIES) {
        const chart = result.charts[diff];
        if (!chart) continue;

        const blob = new Blob([JSON.stringify(chart, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${result.songName}-${diff}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    }
  };

  const handleReset = () => {
    setStage('upload');
    setChartData(null);
    setError(null);
    setAudioFiles([]);
    setCurrentFileIndex(0);
    setSongName('');
    setArtist('');
    setTapOnly(false);
    setBatchResults({});
    setAllCharts(null);
  };

  const totalNotes = chartData
    ? chartData.judgeLines.reduce((s, l) => s + l.notes.length, 0)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1d2e] to-[#2a2e38] text-[#e8eef6] px-6 py-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              生成谱面
            </h1>
            <p className="text-white/40 text-sm mt-0.5">AI 音频分析 · 自动生成</p>
          </div>
        </div>

        {/* Stage: Upload & Config */}
        {stage === 'upload' && (
          <>
            {/* Drop zone */}
            <div
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all mb-6 ${
                audioFiles.length > 0
                  ? 'border-indigo-500/50 bg-indigo-500/5'
                  : 'border-white/10 hover:border-white/20'
              }`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              {audioFiles.length > 0 ? (
                <div className="flex flex-col items-center gap-2">
                  <Music size={40} className="text-indigo-400" />
                  <p className="font-medium text-indigo-300">
                    已选择 {audioFiles.length} 个文件
                  </p>
                  <p className="text-white/30 text-xs">
                    点击添加更多文件
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Upload size={40} className="text-white/20" />
                  <p className="text-white/50">拖拽音频文件到此处</p>
                  <p className="text-white/30 text-sm">支持 MP3 / WAV · 可多选</p>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".mp3,.wav"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files;
                  if (files && files.length > 0) handleFiles(files);
                }}
              />
            </div>

            {/* File list */}
            {audioFiles.length > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs text-white/40">文件列表</p>
                  <button
                    onClick={() => {
                      setAudioFiles([]);
                      setCurrentFileIndex(0);
                    }}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    清空全部
                  </button>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {audioFiles.map((file, index) => (
                    <div
                      key={index}
                      onClick={() => {
                        setCurrentFileIndex(index);
                        setSongName(file.name.replace(/\.[^.]+$/, ''));
                      }}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                        index === currentFileIndex
                          ? 'bg-indigo-500/20 border border-indigo-500/50'
                          : 'bg-white/5 hover:bg-white/10 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Music size={16} className={index === currentFileIndex ? 'text-indigo-400' : 'text-white/30'} />
                        <span className={`truncate text-sm ${index === currentFileIndex ? 'text-indigo-300' : 'text-white/50'}`}>
                          {file.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-white/30">
                          {(file.size / (1024 * 1024)).toFixed(1)} MB
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const newFiles = audioFiles.filter((_, i) => i !== index);
                            setAudioFiles(newFiles);
                            if (currentFileIndex >= newFiles.length) {
                              setCurrentFileIndex(Math.max(0, newFiles.length - 1));
                            }
                          }}
                          className="text-red-400 hover:text-red-300"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Song info */}
            <div className="space-y-3 mb-6">
              <div>
                <label className="text-xs text-white/40 mb-1 block">曲名</label>
                <input
                  type="text"
                  value={songName}
                  onChange={(e) => setSongName(e.target.value)}
                  placeholder="输入曲名"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-all placeholder:text-white/20"
                />
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1 block">艺术家</label>
                <input
                  type="text"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="输入艺术家名"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-all placeholder:text-white/20"
                />
              </div>
            </div>

            {/* Difficulty selector */}
            <div className="mb-6">
              <label className="text-xs text-white/40 mb-2 block">难度</label>
              <div className="grid grid-cols-4 gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDifficultyChange(d)}
                    className={`py-2.5 rounded-lg text-sm font-bold transition-all border ${
                      difficulty === d
                        ? 'border-transparent'
                        : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10'
                    }`}
                    style={
                      difficulty === d
                        ? {
                            backgroundColor: DIFFICULTY_COLORS[d] + '22',
                            borderColor: DIFFICULTY_COLORS[d] + '88',
                            color: DIFFICULTY_COLORS[d],
                          }
                        : {}
                    }
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Level slider */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs text-white/40">难度等级</label>
                <span
                  className="text-sm font-bold"
                  style={{ color: DIFFICULTY_COLORS[difficulty] }}
                >
                  Lv.{level}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={16}
                step={0.5}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-white/20 mt-1">
                <span>1</span>
                <span>8</span>
                <span>16</span>
              </div>
            </div>

            {/* Tap-only toggle */}
            <div className="mb-6">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div
                  onClick={() => setTapOnly((v) => !v)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    tapOnly ? 'bg-indigo-500' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      tapOnly ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
                <div>
                  <span className="text-sm font-medium">仅 Tap 模式</span>
                  <span className="text-xs text-white/30 ml-2">用于校准节拍对齐</span>
                </div>
              </label>
            </div>

            {/* Error */}
            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <pre className="text-sm text-red-300 whitespace-pre-wrap font-sans">{error}</pre>
                </div>
              </div>
            )}

            {/* Generate buttons */}
            <div className="space-y-3">
              <button
                onClick={handleGenerate}
                disabled={audioFiles.length === 0}
                className="w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                style={{
                  background: audioFiles.length > 0
                    ? `linear-gradient(135deg, ${DIFFICULTY_COLORS[difficulty]}88, ${DIFFICULTY_COLORS[difficulty]}44)`
                    : undefined,
                  backgroundColor: audioFiles.length > 0 ? undefined : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${audioFiles.length > 0 ? DIFFICULTY_COLORS[difficulty] + '66' : 'rgba(255,255,255,0.1)'}`,
                }}
              >
                <Wand2 size={20} />
                生成当前难度
              </button>
              <button
                onClick={handleGenerateAll}
                disabled={audioFiles.length === 0}
                className="w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                style={{
                  background: audioFiles.length > 0
                    ? `linear-gradient(135deg, ${DIFFICULTY_COLORS['HD']}88, ${DIFFICULTY_COLORS['HD']}44)`
                    : undefined,
                  backgroundColor: audioFiles.length > 0 ? undefined : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${audioFiles.length > 0 ? DIFFICULTY_COLORS['HD'] + '66' : 'rgba(255,255,255,0.1)'}`,
                }}
              >
                <Wand2 size={20} />
                生成当前文件四个难度
              </button>
              {audioFiles.length > 1 && (
                <button
                  onClick={handleBatchGenerateAll}
                  disabled={audioFiles.length === 0}
                  className="w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-gradient-to-r from-purple-600/80 to-indigo-600/80 hover:from-purple-500/80 hover:to-indigo-500/80 border border-purple-500/50"
                >
                  <Layers size={20} />
                  一键生成所有文件四个难度 (共{audioFiles.length * 4}个文件)
                </button>
              )}
            </div>
          </>
        )}

        {/* Stage: Generating */}
        {stage === 'generating' && (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="relative">
              <Loader2 size={56} className="text-indigo-400 animate-spin" />
              <Wand2
                size={24}
                className="text-indigo-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              />
            </div>
            <div className="text-center">
              <p className="text-white/80 font-medium">{generatingStep}</p>
              <p className="text-white/30 text-sm mt-1">这可能需要几秒钟...</p>
            </div>
          </div>
        )}

        {/* Stage: Done */}
        {stage === 'done' && (
          <>
            {/* Success banner */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 mb-6">
              <CheckCircle size={22} className="text-green-400 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-300">{batchResults && Object.keys(batchResults).length > 0 ? `成功生成 ${Object.keys(batchResults).length} 首歌曲` : allCharts ? '四个难度生成成功' : '谱面生成成功'}</p>
                <p className="text-white/40 text-xs mt-0.5">基于音频节拍与频域分析</p>
              </div>
            </div>

            {/* Batch results display */}
            {batchResults && Object.keys(batchResults).length > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <p className="text-white/40 text-xs mb-3">已生成的歌曲</p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {Object.entries(batchResults).map(([fileIdxStr, result]) => (
                    <div key={fileIdxStr} className="p-3 rounded-lg bg-white/5 border border-white/10">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-purple-300">{result.songName}</p>
                          <p className="text-white/30 text-xs">{result.artist || 'Unknown Artist'}</p>
                        </div>
                        <div className="flex gap-1">
                          {DIFFICULTIES.map(diff => (
                            <span
                              key={diff}
                              className="px-2 py-1 rounded text-xs font-bold"
                              style={{
                                backgroundColor: DIFFICULTY_COLORS[diff] + '33',
                                color: DIFFICULTY_COLORS[diff],
                              }}
                            >
                              {diff}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Generated difficulties display */}
            {allCharts && Object.keys(batchResults).length === 0 && (
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 mb-6">
                <p className="text-white/40 text-xs mb-2">已生成的难度</p>
                <div className="flex gap-2 flex-wrap">
                  {DIFFICULTIES.map(diff => (
                    <button
                      key={diff}
                      onClick={() => {
                        setChartData(allCharts![diff]);
                        setDifficulty(diff);
                        setLevel(DIFFICULTY_DEFAULT_LEVELS[diff]);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all border ${
                        chartData?.meta.difficulty === diff
                          ? ''
                          : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10'
                      }`}
                      style={
                        chartData?.meta.difficulty === diff
                          ? {
                              backgroundColor: DIFFICULTY_COLORS[diff] + '22',
                              borderColor: DIFFICULTY_COLORS[diff] + '66',
                              color: DIFFICULTY_COLORS[diff],
                            }
                          : {}
                      }
                    >
                      {diff} Lv.{DIFFICULTY_DEFAULT_LEVELS[diff]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chart info card */}
            {Object.keys(batchResults).length === 0 && (
              <div className="p-5 rounded-xl bg-white/5 border border-white/10 mb-6">
                <h3 className="font-bold text-lg mb-1">{chartData.meta.songName}</h3>
                <p className="text-white/40 text-sm mb-4">{chartData.meta.artist}</p>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                  <div>
                    <span className="text-white/30 text-xs block">BPM</span>
                    <span className="font-medium">{chartData.meta.bpm}</span>
                  </div>
                  <div>
                    <span className="text-white/30 text-xs block">难度</span>
                    <span
                      className="font-bold"
                      style={{ color: DIFFICULTY_COLORS[chartData.meta.difficulty] }}
                    >
                      {chartData.meta.difficulty} {chartData.meta.level}
                    </span>
                  </div>
                  <div>
                    <span className="text-white/30 text-xs block">音符总数</span>
                    <span className="font-medium">{totalNotes}</span>
                  </div>
                  <div>
                    <span className="text-white/30 text-xs block">判定线</span>
                    <span className="font-medium">{chartData.judgeLines.length}</span>
                  </div>
                </div>

                {/* Note type breakdown */}
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-white/30 text-xs mb-2">音符分布</p>
                  <NoteBreakdown judgeLines={chartData.judgeLines} />
                </div>
              </div>
            )}

            {/* Action buttons */}
            {Object.keys(batchResults).length > 0 ? (
              <>
                <div className="flex gap-3 mb-4">
                  <button
                    onClick={handleBatchExport}
                    className="flex-1 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all font-bold flex items-center justify-center gap-2"
                  >
                    <Download size={18} />
                    导出全部 ({Object.keys(batchResults).length * 4}个文件)
                  </button>
                </div>

                <button
                  onClick={handleBatchSaveToCustom}
                  className="w-full py-4 rounded-xl bg-yellow-600 hover:bg-yellow-500 transition-all font-bold flex items-center justify-center gap-2 mb-4"
                >
                  💾 保存全部到自建章节
                </button>
              </>
            ) : (
              <>
                <div className="flex gap-3 mb-4">
                  <button
                    onClick={handlePlay}
                    className="flex-1 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-all font-bold flex items-center justify-center gap-2"
                  >
                    <Play size={18} />
                    开始游玩
                  </button>
                  <button
                    onClick={handleExport}
                    className="flex-1 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all font-bold flex items-center justify-center gap-2"
                  >
                    <Download size={18} />
                    {allCharts ? '导出全部 (4个文件)' : '导出 JSON'}
                  </button>
                </div>

                <button
                  onClick={handleSaveToCustom}
                  className="w-full py-4 rounded-xl bg-yellow-600 hover:bg-yellow-500 transition-all font-bold flex items-center justify-center gap-2 mb-4"
                >
                  💾 保存到自建章节
                </button>
              </>
            )}

            <button
              onClick={handleReset}
              className="w-full py-3 rounded-xl text-white/40 hover:text-white/60 text-sm transition-all"
            >
              重新生成
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function NoteBreakdown({ judgeLines }: { judgeLines: ChartData['judgeLines'] }) {
  const counts: Record<string, number> = { tap: 0, hold: 0, drag: 0, flick: 0 };
  for (const line of judgeLines) {
    for (const note of line.notes) {
      counts[note.type] = (counts[note.type] ?? 0) + 1;
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

  const colors: Record<string, string> = {
    tap: '#60a5fa',
    hold: '#4ade80',
    drag: '#f472b6',
    flick: '#fb923c',
  };

  return (
    <div className="space-y-1.5">
      {Object.entries(counts).map(([type, count]) => (
        <div key={type} className="flex items-center gap-2">
          <span className="text-xs text-white/30 w-8">{type}</span>
          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(count / total) * 100}%`,
                backgroundColor: colors[type],
              }}
            />
          </div>
          <span className="text-xs text-white/40 w-8 text-right">{count}</span>
        </div>
      ))}
    </div>
  );
}
