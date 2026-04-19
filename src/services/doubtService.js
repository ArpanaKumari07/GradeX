import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'

const COLLECTION = 'doubts'

export const createDoubt = async ({ studentId, studentName, subject, question }) => {
  return addDoc(collection(db, COLLECTION), {
    studentId,
    studentName,
    subject,
    question,
    status: 'open',
    reply: null,
    repliedAt: null,
    createdAt: serverTimestamp(),
  })
}

export const getDoubtsByStudent = async (studentId) => {
  const q = query(
    collection(db, COLLECTION),
    where('studentId', '==', studentId),
    orderBy('createdAt', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export const getAllDoubts = async () => {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export const replyToDoubt = async (doubtId, reply) => {
  return updateDoc(doc(db, COLLECTION, doubtId), {
    reply,
    status: 'resolved',
    repliedAt: serverTimestamp(),
  })
}

export const deleteDoubt = async (doubtId) => {
  return deleteDoc(doc(db, COLLECTION, doubtId))
}

export const updateDoubt = async (doubtId, data) => {
  return updateDoc(doc(db, COLLECTION, doubtId), data)
}
