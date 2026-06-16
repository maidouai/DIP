import neo4j from 'neo4j-driver';

let driver;

export const neo4jConfig = {
  uri: process.env.NEO4J_URI,
  username: process.env.NEO4J_USERNAME,
  password: process.env.NEO4J_PASSWORD,
  database: process.env.NEO4J_DATABASE || 'neo4j',
};

export const isNeo4jConfigured = () =>
  Boolean(neo4jConfig.uri && neo4jConfig.username && neo4jConfig.password);

export const getDriver = () => {
  if (!isNeo4jConfigured()) {
    return null;
  }

  if (!driver) {
    driver = neo4j.driver(
      neo4jConfig.uri,
      neo4j.auth.basic(neo4jConfig.username, neo4jConfig.password)
    );
  }

  return driver;
};

export const getSession = () => {
  const activeDriver = getDriver();

  if (!activeDriver) {
    return null;
  }

  return activeDriver.session({
    database: neo4jConfig.database,
    defaultAccessMode: neo4j.session.READ,
  });
};

export const closeDriver = async () => {
  if (driver) {
    await driver.close();
    driver = undefined;
  }
};
