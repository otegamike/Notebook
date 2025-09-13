const env = require("dotenv");
env.config();

const {MongoClient, Collection} = require("mongodb");
const express = require("express");
const fs = require("fs");
const path = require("path");

const notefile = path.join(__dirname , "notes.json");
const client = new MongoClient(process.env.CONNECTIONSTRING) ;

async function run() {
    try {
        await client.connect(); 
        console.log("Connected to mongoDb");

        const db = client.db("Note");
        const Collection = db.collection('NoteCollection');

       /* const data = await Collection.findOne({ id : 4}) ;
        const id = data.id ;
        const newID = id + 2 ; */

       // const Updated = {id : 4} ;

       // await Collection.updateOne( {title : 'Books To Read' } , { $set: Updated});

        const newData = await Collection.findOne({} , {sort: {id : -1 }}  );
        console.log(newData.id) ;


       /* if (fs.existsSync(notefile)) {
           const data = fs.readFileSync(notefile);
           const dataJSON = JSON.parse(data);
           //console.log(dataJSON) ; 

           const result = await Collection.insertMany(dataJSON);
           console.log(`inserted ${result.insertedCount} items`)

        } else {
            console.log("file not found")
        } */



    } catch (err) {
        console.error("Error", err) ;
    } finally {
        await client.close();
    }

}

run();