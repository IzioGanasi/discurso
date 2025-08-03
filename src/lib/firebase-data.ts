import { db } from './firebase';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
  arrayUnion,
  arrayRemove,
  writeBatch,
  query,
  orderBy,
} from 'firebase/firestore';
import { formatISO } from 'date-fns';

// Note: We are using serverTimestamp for createdAt, so the type will be Timestamp.
// For simplicity on the client, we can convert it to a string when fetching.
export interface SpeechVersion {
  id: string;
  versionNumber: number;
  draft: string;
  createdAt: string; // Storing as ISO string on the client
  pdfDataUri?: string;
}

export interface Speech {
  id: string;
  theme: string;
  versions: SpeechVersion[];
  createdAt: string; // Storing as ISO string on the client
}

// Helper to convert Firestore Timestamps to ISO strings
const convertTimestamps = (docData: any) => {
  if (docData.createdAt instanceof Timestamp) {
    docData.createdAt = formatISO(docData.createdAt.toDate());
  }
  if (docData.versions) {
    docData.versions = docData.versions.map((v: any) => ({
      ...v,
      createdAt: v.createdAt instanceof Timestamp ? formatISO(v.createdAt.toDate()) : v.createdAt,
    }));
  }
  return docData;
};

export const getAllSpeeches = async (): Promise<Speech[]> => {
  const speechesCol = collection(db, 'speeches');
  const q = query(speechesCol, orderBy('createdAt', 'desc'));
  const speechSnapshot = await getDocs(q);
  const speechList = speechSnapshot.docs.map(doc => {
    const data = convertTimestamps(doc.data());
    return { id: doc.id, ...data } as Speech;
  });
  return speechList;
};

export const getSpeechById = async (id: string): Promise<Speech | null> => {
  const speechDoc = doc(db, 'speeches', id);
  const speechSnapshot = await getDoc(speechDoc);
  if (speechSnapshot.exists()) {
    const data = convertTimestamps(speechSnapshot.data());
    return { id: speechSnapshot.id, ...data } as Speech;
  } else {
    return null;
  }
};

export const addSpeech = async ({ theme, initialDraft, pdfDataUri }: { theme: string; initialDraft: string; pdfDataUri: string }): Promise<string> => {
    // Generate a new temporary document reference to get a unique ID
    const tempSpeechRef = doc(collection(db, 'speeches'));
    const newVersionId = tempSpeechRef.id;

    const newSpeechRef = await addDoc(collection(db, 'speeches'), {
        theme,
        createdAt: serverTimestamp(),
        versions: [
            {
                id: newVersionId, // Use the unique ID for the version
                versionNumber: 1,
                draft: initialDraft,
                createdAt: serverTimestamp(),
                pdfDataUri,
            },
        ],
    });
    return newSpeechRef.id;
};

export const addSpeechVersion = async (speechId: string, { newDraft, pdfDataUri }: { newDraft: string; pdfDataUri: string }) => {
    const speechRef = doc(db, 'speeches', speechId);
    const speechSnapshot = await getDoc(speechRef);
    if (speechSnapshot.exists()) {
        const speech = speechSnapshot.data();
        const newVersionNumber = speech.versions.length > 0 ? Math.max(...speech.versions.map((v: SpeechVersion) => v.versionNumber)) + 1 : 1;
        
        // Generate a new temporary document reference to get a unique ID
        const newVersionRef = doc(collection(db, 'speeches'));

        const newVersion = {
            id: newVersionRef.id,
            versionNumber: newVersionNumber,
            draft: newDraft,
            createdAt: serverTimestamp(), // Use server timestamp for consistency
            pdfDataUri,
        };

        await updateDoc(speechRef, {
            versions: arrayUnion(newVersion)
        });
    }
};

export const updateSpeechVersion = async (speechId: string, versionId: string, updates: { draft: string }) => {
    const speechRef = doc(db, 'speeches', speechId);
    const speechSnapshot = await getDoc(speechRef);

    if (speechSnapshot.exists()) {
        const speechData = speechSnapshot.data();
        // The `versions` array from Firestore needs to be treated as a plain array.
        // We find the index of the version we want to update.
        const versionIndex = speechData.versions.findIndex((v: any) => v.id === versionId);

        if (versionIndex > -1) {
            // Create a new array with the updated version.
            const newVersionsArray = [...speechData.versions];
            newVersionsArray[versionIndex] = {
                ...newVersionsArray[versionIndex],
                ...updates,
            };

            // Update the document with the new versions array.
            await updateDoc(speechRef, { versions: newVersionsArray });
        } else {
            throw new Error(`Version with ID ${versionId} not found in speech ${speechId}`);
        }
    } else {
        throw new Error(`Speech with ID ${speechId} not found.`);
    }
};


export const deleteSpeechVersion = async (speechId: string, versionId: string) => {
    const speechRef = doc(db, 'speeches', speechId);
    const speechSnapshot = await getDoc(speechRef);

    if (speechSnapshot.exists()) {
        const speech = speechSnapshot.data() as Speech;
        const versionToDelete = speech.versions.find(v => v.id === versionId);
        
        if (versionToDelete) {
             // Firestore needs the exact object to remove, including the original Timestamp if it exists
             // So we fetch the original version object and use it for removal
            const originalVersion = speechSnapshot.data().versions.find((v:any) => v.id === versionId);

            if (originalVersion) {
                await updateDoc(speechRef, {
                    versions: arrayRemove(originalVersion)
                });

                // If no versions left, delete the entire speech document
                const updatedSpeech = await getDoc(speechRef);
                if (updatedSpeech.exists() && updatedSpeech.data().versions.length === 0) {
                    await deleteDoc(speechRef);
                }
            }
        }
    }
};
