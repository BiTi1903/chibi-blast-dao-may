#!/usr/bin/env bash
# One-time operator task in Google Cloud Shell. No local or CI key files.
set -euo pipefail
project=crested-ability-k3x0l
number=646790841215
region=asia-south1
service=game-3anhem
pool=chibi-github
name=chibi-release
account="$name@$project.iam.gserviceaccount.com"
repo=BiTi1903/chibi-blast-dao-may
repo_id=1501626287
cloud(){ gcloud "$@" --project="$project"; }
[[ $(cloud projects describe "$project" --format='value(projectNumber)') == "$number" ]] ||
  { echo "Không xác minh được dự án $project" >&2; exit 1; }
runtime=$(cloud run services describe "$service" --region="$region" --format='value(spec.template.spec.serviceAccountName)')
[[ -n $runtime && $runtime != "$account" ]] ||
  { echo 'Kiểm tra tài khoản chạy dịch vụ trước khi cấp quyền.' >&2; exit 1; }

echo "GitHub Actions của $repo trên main sẽ được phép triển khai $service tại $project."
echo "Quy trình có thể chạy mã với quyền của $runtime. Hãy kiểm tra tài khoản này và giới hạn quyền ghi main."
echo 'Ảnh container được lưu ở Artifact Registry và có thể phát sinh phí.'
read -r -p "Nhập tên dịch vụ $service để tiếp tục: " answer
[[ $answer == "$service" ]] || exit 1
cloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com artifactregistry.googleapis.com run.googleapis.com
if ! cloud artifacts repositories describe chibi-releases --location="$region" >/dev/null 2>&1; then
  cloud artifacts repositories create chibi-releases --repository-format=docker --location="$region"
fi
if ! cloud iam service-accounts describe "$account" >/dev/null 2>&1; then
  cloud iam service-accounts create "$name" --display-name='Chibi GitHub release'
fi
pool_cmd=(iam workload-identity-pools)
if ! cloud "${pool_cmd[@]}" describe "$pool" --location=global >/dev/null 2>&1; then
  cloud "${pool_cmd[@]}" create "$pool" --location=global --display-name='Chibi GitHub'
fi

# Trust the repository and its owner by numeric ID, not a contributor name.
condition="assertion.repository_id == '$repo_id' && assertion.repository_owner_id == '144934554' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == '$repo/.github/workflows/release.yml@refs/heads/main' && assertion.environment == 'chibi-production' && assertion.event_name in ['push','workflow_dispatch']"
providers=(iam workload-identity-pools providers)
scope=(--location=global --workload-identity-pool="$pool")
issuer=https://token.actions.githubusercontent.com
mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id'
existing=$(cloud "${providers[@]}" list "${scope[@]}" --format='value(name)')
if [[ -z $existing ]]; then
  cloud "${providers[@]}" create-oidc main "${scope[@]}" --issuer-uri="$issuer" \
    --attribute-mapping="$mapping" --attribute-condition="$condition"
elif [[ $existing == "projects/$number/locations/global/workloadIdentityPools/$pool/providers/main" ]]; then
  cloud "${providers[@]}" describe main "${scope[@]}" --format=json |
    node -e 'const p=JSON.parse(require("fs").readFileSync(0));
      if(p.oidc?.issuerUri!==process.argv[1] || p.attributeCondition!==process.argv[2] ||
         p.attributeMapping?.["attribute.repository_id"]!=="assertion.repository_id" || p.disabled)
        throw Error("Cấu hình nhận dạng khác với dự kiến, dừng cấp quyền")' "$issuer" "$condition"
else
  echo 'Nhóm nhận dạng này đã được sử dụng. Dừng cấp quyền.' >&2
  exit 1
fi
# Grant the deployer access only on the target resources.
member="serviceAccount:$account"
cloud artifacts repositories add-iam-policy-binding chibi-releases --location="$region" \
  --member="$member" --role=roles/artifactregistry.writer --quiet >/dev/null
cloud run services add-iam-policy-binding "$service" --region="$region" \
  --member="$member" --role=roles/run.developer --quiet >/dev/null
cloud iam service-accounts add-iam-policy-binding "$runtime" \
  --member="$member" --role=roles/iam.serviceAccountUser --quiet >/dev/null
cloud iam service-accounts add-iam-policy-binding "$account" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.repository_id/$repo_id" --quiet >/dev/null
echo 'Đã liên kết. Đợi quyền có hiệu lực rồi đặt biến CHIBI_CLOUD_RUN=true và chạy Chibi release trên main.'
echo "https://github.com/$repo/settings/variables/actions"
echo "https://github.com/$repo/actions/workflows/release.yml"
