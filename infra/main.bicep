targetScope = 'resourceGroup'

param location string = 'centralindia'
param environmentName string = 'dev'
param postgresAdmin string
@secure()
param postgresPassword string

var suffix = uniqueString(resourceGroup().id, environmentName)

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2023-12-01-preview' = {
  name: 'fitpass-pg-${suffix}'
  location: location
  sku: { name: 'Standard_B1ms', tier: 'Burstable' }
  properties: {
    administratorLogin: postgresAdmin
    administratorLoginPassword: postgresPassword
    version: '16'
    storage: { storageSizeGB: 32 }
  }
}

resource postgresDatabase 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2023-12-01-preview' = {
  parent: postgres
  name: 'fitpass'
  properties: { charset: 'UTF8', collation: 'en_US.utf8' }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'fitpass${substring(suffix, 0, 16)}'
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: { allowBlobPublicAccess: false, minimumTlsVersion: 'TLS1_2' }
}

resource insights 'Microsoft.Insights/components@2020-02-02' = {
  name: 'fitpass-insights-${suffix}'
  location: location
  kind: 'web'
  properties: { Application_Type: 'web' }
}

resource vault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: 'fitpass-kv-${substring(suffix, 0, 18)}'
  location: location
  properties: {
    tenantId: subscription().tenantId
    sku: { family: 'A', name: 'standard' }
    enableRbacAuthorization: true
  }
}

resource customerSwa 'Microsoft.Web/staticSites@2023-12-01' = {
  name: 'fitpass-customer-${environmentName}-${suffix}'
  location: location
  sku: { name: 'Free', tier: 'Free' }
  properties: {}
}

resource ownerSwa 'Microsoft.Web/staticSites@2023-12-01' = {
  name: 'fitpass-owner-${environmentName}-${suffix}'
  location: location
  sku: { name: 'Free', tier: 'Free' }
  properties: {}
}

resource adminSwa 'Microsoft.Web/staticSites@2023-12-01' = {
  name: 'fitpass-admin-${environmentName}-${suffix}'
  location: location
  sku: { name: 'Free', tier: 'Free' }
  properties: {}
}

output postgresServer string = postgres.properties.fullyQualifiedDomainName
output applicationInsightsConnection string = insights.properties.ConnectionString
output keyVaultName string = vault.name
output storageAccountName string = storage.name
