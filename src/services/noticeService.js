import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'

const COLLECTION = 'notices'

export const createNotice = async ({ teacherId, teacherName, title, content, category }) => {
  return addDoc(collection(db, COLLECTION), {
    teacherId,
    teacherName,
    title,
    content,
    category,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export const getAllNotices = async () => {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export const updateNotice = async (noticeId, data) => {
  return updateDoc(doc(db, COLLECTION, noticeId), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export const deleteNotice = async (noticeId) => {
  return deleteDoc(doc(db, COLLECTION, noticeId))
}
