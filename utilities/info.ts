import {Project} from "./info.types"
import pop from "../assets/images/screenshots/pop.png"
import quoridor from "../assets/images/screenshots/quoridor.png"
import nt from "../assets/images/screenshots/nt.png"
import nlp from "../assets/images/screenshots/nlp.png"
import segmentation from "../assets/images/screenshots/segmentation.png"
import wordgame from "../assets/images/screenshots/wordgame.png"
import pop_mobile from "../assets/images/screenshots/pop-mobile.jpg"
import quoridor_mobile from "../assets/images/screenshots/quoridor-mobile.png"
import nt_mobile from "../assets/images/screenshots/nt-mobile.jpg"
import segmentation_mobile from "../assets/images/screenshots/segmentation-mobile.png"
import wordgame_mobile from "../assets/images/screenshots/wordgame-mobile.png"
import mines from "../assets/images/screenshots/mines.gif"
import mines_mobile from "../assets/images/screenshots/mines-mobile.gif"
import mlbusiness from "../assets/images/screenshots/mlbusiness.png"
import segmentationpointcloud from "../assets/images/screenshots/segmentation-pointcloud.png"
import plantguardian from "../assets/images/screenshots/plantguardian.jpg"
import plantguardianmobile from "../assets/images/screenshots/plantguardian-mobile.jpg"
import termuxcmdhub from "../assets/images/screenshots/termux-cmd-hub.png"
import gpt2 from "../assets/images/screenshots/gpt2.png"
import gpt2_2 from "../assets/images/screenshots/gpt2_2.png"
import psicologialetizia from "../assets/images/screenshots/psicologialetizia.png"
import peopletracker from "../assets/images/screenshots/peopletracker_live_camera.png"
import peopletracker2 from "../assets/images/screenshots/peopletracker_list.png"
import peopletracker3 from "../assets/images/screenshots/peopletracker_smart_merge.png"
import edgecraftai from "../assets/images/screenshots/edgecraftai.png"
import edgecraftai2 from "../assets/images/screenshots/edgecraftai2.png"
import edgecraftai3 from "../assets/images/screenshots/edgecraftai3.png"
import jobfinder from "../assets/images/screenshots/jobfinder.png"
import jobfinder2 from "../assets/images/screenshots/jobfinder2.png"
import chat from "@assets/images/screenshots/chat-rich.png"
import reader from "@assets/images/screenshots/reader.png"
import constellation from "@assets/images/screenshots/constellation.png"
import lab from "@assets/images/screenshots/local-ai-lab.png"

import barquests from "@assets/images/screenshots/barquests.png"
import session from "@assets/images/screenshots/barquests-session.png"
import skills from "@assets/images/screenshots/barquests-skills.png"
import coach from "@assets/images/screenshots/barquests-coach.png"

import watchSite from "@assets/images/screenshots/watch-landing.png"
import watchFace from "@assets/images/screenshots/watch-watchface.png"
import watchRecorder from "@assets/images/screenshots/watch-recorder_live.png"
import watchAssistant from "@assets/images/screenshots/watch-assistant_answer.png"
import watchNavigation from "@assets/images/screenshots/watch-navigation.png"
import watchActivity from "@assets/images/screenshots/watch-activity_rings.png"

import ProjectInfo from "./projects.json"

//head
export const introduce = `/*welcome to my portfolio*/`
export const commands = [
  {
    auto: true,
    input: `cat introduction.txt`,
    output: `<p>Hi, this is a work in progress <br/>Try to interact with me (drag, close, resize)</p>`,
  },
  {auto: false, input: "", output: `Nice try, but I'm still working on this feature`},
]

export const email: string = "pulvirentimichele00@gmail.com"
export const linkedin: string = "https://www.linkedin.com/in/michele-pulvirenti"
export const github: string = "https://github.com/Mikecheek"

export enum P_CATEGORY {
  MLCV = "CV",
  MLNLP = "NLP",
  LLM = "LLM",
  WEB = "Web",
  LOW = "Low Level",
  AI = "AI",
}

export const P_FULLCATEGORY: {[key: string]: string} = {
  CV: "Computer Vision",
  NLP: "Natural Language Processing",
  LLM: "Large Language Models",
  Web: "Web Development",
  "Low Level": "Low Level Programming",
  AI: "Artificial Intelligence",
}

const projectImages: Record<string, Pick<Project, "image" | "image_mobile" | "video" | "featured" | "captions">> = {
  "customos-esp32-s3-amoled": {
    image: [watchSite, watchFace, watchRecorder, watchAssistant, watchNavigation, watchActivity],
    image_mobile: watchFace,
    captions: [
      "AmoledWatch OS landing page",
      "Watch face with activity and battery indicators",
      "Recording a voice memo",
      "Setting a timer with the voice assistant",
      "Turn-by-turn navigation",
      "Daily activity rings",
    ],
  },
  "calisthenics-quest": {
    image: [barquests, session, skills, coach],
    image_mobile: [barquests, session, skills, coach],
    captions: [
      "BarQuests landing page",
      "A personalized front lever session",
      "Progress across 50 skills",
      "AI coaching based on training history",
    ],
  },
  "local-ai-lab": {
    image: lab,
    image_mobile: lab,
    captions: ["Local AI Lab dashboard with sample usage data"],
  },
  "rag-webapp": {
    image: [chat, reader, constellation],
    image_mobile: [chat, reader, constellation],
    captions: [
      "A timeline with citations to the original passages",
      "Reading a source document",
      "A map of related passages",
    ],
  },
  jobhunter: {
    image: [jobfinder, jobfinder2],
    image_mobile: [jobfinder, jobfinder2],
  },
  edgecraftai: {
    image: [edgecraftai, edgecraftai2, edgecraftai3],
    image_mobile: [edgecraftai, edgecraftai2, edgecraftai3],
  },
  peopletracker: {
    image: [peopletracker, peopletracker2, peopletracker3],
    image_mobile: [peopletracker, peopletracker2, peopletracker3],
  },
  plantguardian: {
    image: plantguardian,
    image_mobile: plantguardianmobile,
  },
  termuxcmdhub: {
    image: termuxcmdhub,
    image_mobile: termuxcmdhub,
  },
  gpt2fromscratch: {
    featured: true,
    image: [gpt2, gpt2_2],
    image_mobile: [gpt2, gpt2_2],
  },
  segmentationpointcloud: {
    featured: true,
    image: segmentationpointcloud,
    image_mobile: segmentationpointcloud,
  },
  psicologialetizia: {
    image: psicologialetizia,
    image_mobile: psicologialetizia,
  },
  segmentationunderwater: {
    image: segmentation,
    image_mobile: segmentation_mobile,
    video: require("../assets/videos/segmented-very-low.mp4"),
  },
  nlprecommendation: {
    image: nlp,
    image_mobile: nlp,
  },
  minerecognition: {
    image: mines,
    image_mobile: mines_mobile,
  },
  mlbusinessassistant: {
    featured: true,
    image: mlbusiness,
    image_mobile: mlbusiness,
  },
  naturalmentetecnologici: {
    image: nt,
    image_mobile: nt_mobile,
    video: require("../assets/videos/nt-new.mp4"),
  },
  quoridorlandtiger: {
    image: quoridor,
    image_mobile: quoridor_mobile,
    video: require("../assets/videos/quoridor.mp4"),
  },
  popfunding: {
    image: pop,
    image_mobile: pop_mobile,
    video: require("../assets/videos/pop-low.mp4"),
  },
  wordgame: {
    image: wordgame,
    image_mobile: wordgame_mobile,
  },
}

export const projectsList: Project[] = ProjectInfo.map((project) => {
  const category = [project.category].flat().map((key) => P_CATEGORY[key as keyof typeof P_CATEGORY])
  return {...project, ...projectImages[project.id], category}
})
