# Simple search functionality
Write-Host "Creating simple search implementation..."

$result = @{
    success = $true
    data = @(
        @{
            _id = "1"
            title = "Sample Item"
            description = "This is a sample item"
            contentType = "text"
            snippet = "Sample snippet..."
            createdAt = Get-Date
        }
    )
}