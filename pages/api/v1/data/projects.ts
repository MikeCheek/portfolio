import type {NextApiRequest, NextApiResponse} from "next"
import {projectsList} from "@utilities/info"

export default function projects(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD")
    return res.status(405).json({message: "Method not allowed"})
  }
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400")
  return res.status(200).json(projectsList)
}
