import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

let env;
const valid = () => ({
  title: 'Deliver parcel',
  description: '',
  dueDate: '2026-12-20',
  priority: 'high',
  completed: false,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
const tasks = (db, uid) => collection(db, 'users', uid, 'tasks');
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-gigflow',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(() => env.clearFirestore());
after(() => env.cleanup());

test('owner can create, read, update, and delete', async () => {
  const db = env.authenticatedContext('ana').firestore();
  const ref = await assertSucceeds(addDoc(tasks(db, 'ana'), valid()));
  await assertSucceeds(getDocs(tasks(db, 'ana')));
  await assertSucceeds(updateDoc(ref, { completed: true, updatedAt: serverTimestamp() }));
  await assertSucceeds(deleteDoc(ref));
});
test('other users and signed-out visitors are denied', async () => {
  const ref = await addDoc(tasks(env.authenticatedContext('ana').firestore(), 'ana'), valid());
  for (const db of [
    env.authenticatedContext('ben').firestore(),
    env.unauthenticatedContext().firestore(),
  ]) {
    await assertFails(getDoc(doc(db, ref.path)));
    await assertFails(addDoc(tasks(db, 'ana'), valid()));
    await assertFails(
      updateDoc(doc(db, ref.path), { completed: true, updatedAt: serverTimestamp() }),
    );
    await assertFails(deleteDoc(doc(db, ref.path)));
  }
});
test('invalid data is rejected', async () => {
  const db = env.authenticatedContext('ana').firestore();
  const bad = [
    { title: '' },
    { title: 'x'.repeat(101) },
    { description: 'x'.repeat(1001) },
    { dueDate: '20-12-2026' },
    { dueDate: '2026-13-01' },
    { priority: 'urgent' },
    { completed: 'no' },
    { createdAt: new Date(0) },
    { updatedAt: new Date(0) },
    { role: 'admin' },
    { startTime: '9:00' },
    { startTime: '24:00' },
    { startTime: null },
    { endTime: '12:00' },
    { startTime: '10:00', endTime: '10:00' },
    { startTime: '12:00', endTime: '10:00' },
  ];
  for (const change of bad) await assertFails(addDoc(tasks(db, 'ana'), { ...valid(), ...change }));
  const { title, ...missing } = valid();
  await assertFails(addDoc(tasks(db, 'ana'), missing));
});
test('times are optional and can be added or removed', async () => {
  const db = env.authenticatedContext('ana').firestore();
  await assertSucceeds(addDoc(tasks(db, 'ana'), { ...valid(), startTime: '09:30' }));
  const ref = await assertSucceeds(
    addDoc(tasks(db, 'ana'), { ...valid(), startTime: '10:00', endTime: '12:00' }),
  );
  await assertFails(updateDoc(ref, { startTime: deleteField(), updatedAt: serverTimestamp() }));
  await assertSucceeds(
    updateDoc(ref, {
      startTime: deleteField(),
      endTime: deleteField(),
      updatedAt: serverTimestamp(),
    }),
  );
});
test('createdAt cannot change, and other paths are closed', async () => {
  const db = env.authenticatedContext('ana').firestore();
  const ref = await addDoc(tasks(db, 'ana'), valid());
  await assertFails(updateDoc(ref, { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  await assertFails(setDoc(doc(db, 'users', 'ana'), { a: 1 }));
  await assertFails(setDoc(doc(db, 'public', 'x'), { a: 1 }));
});
