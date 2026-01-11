import { initializeApp } from 'firebase/app';
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    getDocs,
    collection,
    addDoc,
    onSnapshot,
    query,
    where,
    orderBy,
    limit,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyD3L8KH9sTtOFDMCM8B1jUAgpkaC0JkDbU",
  authDomain: "learning-firestorage.firebaseapp.com",
  projectId: "learning-firestorage",
  storageBucket: "learning-firestorage.firebasestorage.app",
  messagingSenderId: "728414408336",
  appId: "1:728414408336:web:2993df1dbabc409a741215",
  measurementId: "G-G1398SR5XP"
};

const app = initializeApp(firebaseConfig);

// getFirestore() - Gets the Firestore database instance for your Firebase app
// This is your connection to the Firestore database
const firestore = getFirestore();

// doc() - Creates a reference to a specific document in Firestore
// Takes: (database instance, 'collectionName/documentId')
// This doesn't read or write data, it just creates a "pointer" to the document
const specialOfTheDay = doc(firestore, 'dailySpecial/2021-09-14');
//const childDoc = doc(specialOfTheDay, 'orderHistory/totalSales');

// setDoc() - Writes data to a document (creates or overwrites the entire document)
// Takes: (document reference, data object)
// If the document exists, it replaces all existing data
// If the document doesn't exist, it creates a new one
function writeDailySpecial () {
    const docData = {
        description: 'A delicous vanilla latte',
        price: 3.99,
        milk: 'Whole',
        vegan: false,
    };
    setDoc(specialOfTheDay, docData)
};

// collection() - Creates a reference to a collection in Firestore
// Takes: (database instance, 'collectionName')
// This is like a reference to a folder that contains documents
const ordersCollection = collection(firestore, 'orders');

// addDoc() - Adds a NEW document to a collection with an auto-generated ID
// Takes: (collection reference, data object)
// Returns: The newly created document reference (with the auto-generated ID)
// This only works for NEW documents - use setDoc() if you want to specify the document ID
async function addANewDocument() {
    const newDoc = await addDoc(ordersCollection, {
        customer: 'Arthur',
        drink: 'Latte',
        total_cost: (100 + Math.floor(Math.random() * 400)) / 100,
    });
    console.log(`Your doc was created at ${newDoc.path}`);
};

// getDoc() - Reads a document ONCE (single read, no real-time updates)
// Takes: (document reference)
// Returns: A DocumentSnapshot containing the document data
// This is a "one-time" read - it won't update if the document changes later
async function readASingleDocument() {
    const mySnapshot = await getDoc(specialOfTheDay)
    if (mySnapshot.exists()) {
        const docData = mySnapshot.data();
        console.log(`my data is ${JSON.stringify(docData)}`);
    }
};

// Store the unsubscribe function so we can stop listening later
let dailySpecialUnsubscribe;

// onSnapshot() - Sets up a REAL-TIME listener that automatically updates when the document changes
// Takes: (document reference, callback function)
// Returns: An unsubscribe function to stop listening
// This reads the document immediately AND then listens for any changes
// The callback function runs every time the document data changes in Firestore
// Use this for live data that needs to stay updated (like chat messages, live scores, etc.)
function listenToDocument() {
    dailySpecialUnsubscribe = onSnapshot(specialOfTheDay, (docSnapshot) => {
        if (docSnapshot.exists()) {
            const docData = docSnapshot.data();
            console.log(`In realtime, docData is ${JSON.stringify(docData)}`)
        }
    })
}

let unsubscribeCustomerOrders;
async function queryForDocuments() {
    const customerOrderQuery = query(
        collection(firestore, 'orders'),
        where('drink', '==', 'Latte'),
        orderBy('total_cost'),
        limit(10)
    );
    unsubscribeCustomerOrders = onSnapshot(
        customerOrderQuery,
        (querySnapshot) => {
            console.log(JSON.stringify(querySnapshot.docs.map((e) => e.data())));
        }
    )
    // const querySnapshot = await getDocs(customerOrderQuery);
    // onSnapshot(customerOrderQuery, (QuerySnapshot) => {
    //    console.log(JSON.stringify(QuerySnapshot.docs.map((e) => e.data())));
    // })
    // querySnapshot.forEach((snap) => {
    //    console.log(`Document ${snap.id} contains ${JSON.stringify(snap.data())}`);
    // });
}

// Call the unsubscribe function to stop listening for real-time updates
// Important: Always unsubscribe from listeners when you no longer need them to avoid memory leaks
function cancelMyListenerAtTheAppropriateTime() {
    dailySpecialUnsubscribe();
    unsubscribeCustomerOrders();
}

writeDailySpecial();
addANewDocument();
readASingleDocument();
listenToDocument();
queryForDocuments();