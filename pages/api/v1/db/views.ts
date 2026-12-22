import type {NextApiRequest, NextApiResponse} from "next"

// The legacy Firestore tracker is disabled. Always terminate the request.
export default function views(_req: NextApiRequest, res: NextApiResponse) {
  res.status(410).json({ok: false, message: "Legacy tracking is disabled.", date: []})
}
