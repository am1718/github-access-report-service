const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const ORG = process.env.ORG_NAME;

const headers = {
  Authorization: `Bearer ${GITHUB_TOKEN}`,
  Accept: "application/vnd.github+json"
};

app.get("/access-report", async (req, res) => {
  try {

    const reposResponse = await axios.get(
      `https://api.github.com/orgs/${ORG}/repos`,
      { headers }
    );

    const repos = reposResponse.data;

    const userAccess = {};

    await Promise.all(
      repos.map(async (repo) => {

        const collabResponse = await axios.get(
          `https://api.github.com/repos/${ORG}/${project}/collaborators`,
          { headers }
        );

        collabResponse.data.forEach((user) => {

          if (!userAccess[user.login]) {
            userAccess[user.login] = [];
          }

          userAccess[user.login].push(repo.name);

        });

      })
    );

    res.json(userAccess);

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: "Error fetching GitHub data"
    });

  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});