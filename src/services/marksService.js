import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'

const COLLECTION = 'marks'

export const addMarks = async ({ studentId, studentName, subject, marks, maxMarks, teacherId }) => {
  return addDoc(collection(db, COLLECTION), {
    studentId,
    studentName,
    subject,
    marks: Number(marks),
    maxMarks: Number(maxMarks),
    teacherId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export const getMarksByStudent = async (studentId) => {
  const q = query(
    collection(db, COLLECTION),
    where('studentId', '==', studentId),
    orderBy('createdAt', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export const getAllMarks = async () => {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export const updateMarks = async (markId, data) => {
  return updateDoc(doc(db, COLLECTION, markId), {
    ...data,
    marks: Number(data.marks),
    maxMarks: Number(data.maxMarks),
    updatedAt: serverTimestamp(),
  })
}

export const deleteMarks = async (markId) => {
  return deleteDoc(doc(db, COLLECTION, markId))
}
